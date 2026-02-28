from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
import numpy as np
from datetime import datetime, timedelta

app = FastAPI(title="Smart Energy API")
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)
class ForecastRequest(BaseModel):
    hours: int = 24

class RecoRequest(BaseModel):
    current_kw: float
    hour: int
def generate_timeseries(hours=72, seed=42):
    """
    Симуляция энергопотребления школы (kW) за последние hours часов.
    Паттерн: утром/днем выше, ночью ниже + небольшой шум.
    """
    rng = np.random.default_rng(seed)
    now = datetime.now()
    timestamps = [(now - timedelta(hours=(hours - 1 - i))).isoformat(timespec="minutes") for i in range(hours)]

    base = []
    for i in range(hours):
        h = (now - timedelta(hours=(hours - 1 - i))).hour
        if 7 <= h <= 17:
            val = 65 + 10*np.sin((h-7)/10*np.pi)  
        elif 18 <= h <= 22:
            val = 45 + 5*np.sin((h-18)/5*np.pi)   
        else:
            val = 25 + 3*np.sin(h/24*np.pi*2)  
        base.append(val)

    noise = rng.normal(0, 2.5, size=hours)
    values = np.maximum(5, np.array(base) + noise)

    return timestamps, values.tolist()

def simple_forecast(last_values, horizon=24):
    """
    Очень простой прогноз: комбинация тренда + скользящее среднее.
    Для хакатона достаточно: главное показать “AI-прогноз”.
    """
    y = np.array(last_values, dtype=float)
    n = len(y)
    x = np.arange(n)

    a, b = np.polyfit(x, y, 1) 
    trend = a*(np.arange(n, n + horizon)) + b
    window = min(12, n)
    ma = np.mean(y[-window:])
    smooth = np.full(horizon, ma)

    forecast = 0.55 * trend + 0.45 * smooth
    forecast = np.maximum(5, forecast)
    return forecast.tolist()

def recommendations(current_kw: float, hour: int):
    """
    Простые правила + “умный” текст. В реальном проекте это ML/LLM.
    """
    recos = []

    if 7 <= hour <= 17 and current_kw > 70:
        recos.append("Снизить освещение в коридорах на 10–15% (датчики/таймеры).")
        recos.append("Проверить, не включены ли одновременно кондиционеры и отопление.")
    if 18 <= hour <= 22 and current_kw > 50:
        recos.append("Ограничить работу энергоёмких кабинетов после 19:00 (лабы, мастерские).")
    if hour < 7 or hour > 22:
        recos.append("Ночной режим: выключить ПК/проекторы, перевести вентиляцию на минимум.")
    if current_kw < 35:
        recos.append("Потребление низкое — можно фиксировать как ‘хорошую практику’ для геймификации.")

    if not recos:
        recos.append("Нормальный режим: продолжайте мониторинг и ищите пики по зонам/этажам.")

    recos.append("Совет для классов: устраивайте ‘Energy Challenge’ — кто меньше потребит за неделю, тот получает баллы.")

    return recos

def leaderboard_mock():
    """
    Таблица классов: симуляция рейтинга по экономии.
    """
    classes = ["7A", "7B", "8A", "8B", "9A", "9B", "10A", "10B", "11A", "11B", "12A", "12B"]
    rng = np.random.default_rng(7)
    points = rng.integers(50, 140, size=len(classes))
    saved_kwh = rng.uniform(10, 55, size=len(classes))

    rows = []
    for c, p, s in zip(classes, points, saved_kwh):
        rows.append({
            "class": c,
            "points": int(p),
            "saved_kwh": round(float(s), 1)
        })

    rows.sort(key=lambda r: r["points"], reverse=True)
    return rows

@app.get("/energy/latest")
def get_latest_energy():
    ts, vals = generate_timeseries(hours=72)
    return {"timestamps": ts, "values_kw": vals}

@app.post("/forecast")
def post_forecast(req: ForecastRequest):
    ts, vals = generate_timeseries(hours=72)
    fc = simple_forecast(vals, horizon=req.hours)

    now = datetime.now()
    future_ts = [(now + timedelta(hours=i+1)).isoformat(timespec="minutes") for i in range(req.hours)]
    return {"timestamps": future_ts, "forecast_kw": fc}

@app.post("/recommendations")
def post_recommendations(req: RecoRequest):
    recos = recommendations(req.current_kw, req.hour)
    return {"recommendations": recos}

@app.get("/leaderboard")
def get_leaderboard():
    return {"rows": leaderboard_mock()}