import numpy as np
import skfuzzy as fuzz
from skfuzzy import control as ctrl

# ═══════════════════════════════════════════════════════════════════
#  PEPPER GUARD — FUZZY RISK CALCULATOR
#  Diseases: Foot Rot | Pollution Disease | Slow Decline
# ═══════════════════════════════════════════════════════════════════
#
#  DISEASE WEATHER PROFILES:
#
#  🍂 FOOT ROT (Phytophthora capsici)
#     → High risk when: temp 25–32°C + humidity >80% + heavy rainfall
#     → Spreads rapidly through waterlogged soil
#
#  🟤 POLLUTION DISEASE (Colletotrichum gloeosporioides)
#     → High risk when: temp 25–30°C + humidity 65–85% + moderate rain
#     → Fungal spores spread via rain splash during berry development
#
#  🥀 SLOW DECLINE (Nematodes + Fusarium + Pythium)
#     → High risk when: dry spells + low humidity stress the vine
#     → Worsens when soil dries out — weakens root defenses
#     → Year-round but peaks during dry season
#
# ═══════════════════════════════════════════════════════════════════


def _build_system():
    """Build and return the fuzzy control system."""

    # ── INPUT UNIVERSE ──────────────────────────────────────────────
    temperature = ctrl.Antecedent(np.arange(0, 45, 1),      'temperature')
    humidity    = ctrl.Antecedent(np.arange(0, 101, 1),     'humidity')
    rainfall    = ctrl.Antecedent(np.arange(0, 201, 1),     'rainfall')
    confidence  = ctrl.Antecedent(np.arange(0, 1.01, 0.01), 'confidence')

    # ── OUTPUT UNIVERSE ─────────────────────────────────────────────
    risk = ctrl.Consequent(np.arange(0, 11, 1), 'risk')

    # ── TEMPERATURE MEMBERSHIP FUNCTIONS ────────────────────────────
    # cool: below disease-favorable range
    # warm: optimal for all 3 diseases (25–32°C)
    # hot:  above optimal, slows fungal growth
    temperature['cool'] = fuzz.trimf(temperature.universe, [0,  0,  24])
    temperature['warm'] = fuzz.trimf(temperature.universe, [20, 28, 34])
    temperature['hot']  = fuzz.trimf(temperature.universe, [30, 44, 44])

    # ── HUMIDITY MEMBERSHIP FUNCTIONS ────────────────────────────────
    # low:    <50% — favors slow decline (dry stress)
    # medium: 55–75% — favors pollution disease
    # high:   >75% — favors foot rot
    humidity['low']    = fuzz.trimf(humidity.universe, [0,  0,  55])
    humidity['medium'] = fuzz.trimf(humidity.universe, [45, 65, 80])
    humidity['high']   = fuzz.trimf(humidity.universe, [70, 100, 100])

    # ── RAINFALL MEMBERSHIP FUNCTIONS ────────────────────────────────
    # dry:      <30mm  — favors slow decline
    # moderate: 30–100mm — favors pollution disease
    # heavy:    >80mm  — favors foot rot (waterlogging)
    rainfall['dry']      = fuzz.trimf(rainfall.universe, [0,   0,   40])
    rainfall['moderate'] = fuzz.trimf(rainfall.universe, [25,  70,  120])
    rainfall['heavy']    = fuzz.trimf(rainfall.universe, [90,  200, 200])

    # ── CONFIDENCE MEMBERSHIP FUNCTIONS ─────────────────────────────
    # Reflects how certain the ML model is about disease detection
    confidence['low']    = fuzz.trimf(confidence.universe, [0.0, 0.0,  0.5])
    confidence['medium'] = fuzz.trimf(confidence.universe, [0.35, 0.6, 0.75])
    confidence['high']   = fuzz.trimf(confidence.universe, [0.65, 1.0, 1.0])

    # ── RISK OUTPUT MEMBERSHIP FUNCTIONS ────────────────────────────
    risk['no_risk']   = fuzz.trimf(risk.universe, [0,  0,  2])
    risk['low']       = fuzz.trimf(risk.universe, [1,  3,  5])
    risk['moderate']  = fuzz.trimf(risk.universe, [4,  6,  7])
    risk['high']      = fuzz.trimf(risk.universe, [6,  8,  9])
    risk['very_high'] = fuzz.trimf(risk.universe, [8,  10, 10])

    # ═══════════════════════════════════════════════════════════════
    #  FUZZY RULES
    # ═══════════════════════════════════════════════════════════════

    rules = [

        # ── NO RISK ─────────────────────────────────────────────────
        # Low model confidence = uncertain detection → no risk assigned
        ctrl.Rule(confidence['low'] & humidity['low'] & rainfall['dry'],      risk['no_risk']),
        ctrl.Rule(confidence['low'] & humidity['medium'] & rainfall['dry'],   risk['no_risk']),
        ctrl.Rule(temperature['cool'] & humidity['low'] & confidence['low'],  risk['no_risk']),

        # ── LOW RISK ─────────────────────────────────────────────────
        # Conditions only slightly favorable
        ctrl.Rule(confidence['low']    & humidity['medium'],                         risk['low']),
        ctrl.Rule(confidence['medium'] & humidity['low'] & rainfall['dry'],          risk['low']),
        ctrl.Rule(temperature['cool']  & humidity['medium'] & confidence['medium'],  risk['low']),
        ctrl.Rule(temperature['hot']   & humidity['low']   & confidence['medium'],   risk['low']),
        ctrl.Rule(confidence['low']    & rainfall['moderate'],                       risk['low']),

        # ── MODERATE RISK ────────────────────────────────────────────

        # Slow Decline conditions: dry + low humidity stresses vine roots
        ctrl.Rule(confidence['medium'] & humidity['low'] & rainfall['dry'],          risk['moderate']),
        ctrl.Rule(confidence['high']   & humidity['low'] & rainfall['dry'],          risk['moderate']),
        ctrl.Rule(temperature['warm']  & humidity['low'] & confidence['medium'],     risk['moderate']),

        # Pollution Disease conditions: warm + medium humidity + moderate rain
        ctrl.Rule(confidence['medium'] & humidity['medium'] & rainfall['moderate'],  risk['moderate']),
        ctrl.Rule(temperature['warm']  & humidity['medium'] & confidence['medium'],  risk['moderate']),
        ctrl.Rule(confidence['high']   & humidity['medium'] & rainfall['dry'],       risk['moderate']),

        # Foot Rot early conditions: humidity rising but rain not heavy yet
        ctrl.Rule(temperature['warm']  & humidity['high'] & confidence['low'],       risk['moderate']),
        ctrl.Rule(confidence['medium'] & humidity['high'] & rainfall['moderate'],    risk['moderate']),

        # ── HIGH RISK ────────────────────────────────────────────────

        # Pollution Disease peak: warm + medium-high humidity + moderate rain + high confidence
        ctrl.Rule(temperature['warm'] & humidity['medium'] & rainfall['moderate'] & confidence['high'], risk['high']),
        ctrl.Rule(confidence['high']  & humidity['medium'] & rainfall['heavy'],      risk['high']),

        # Slow Decline severe: prolonged dry + low humidity + high confidence
        ctrl.Rule(confidence['high']  & humidity['low'] & rainfall['dry'],           risk['high']),
        ctrl.Rule(temperature['hot']  & humidity['low'] & confidence['high'],        risk['high']),

        # Foot Rot developing: warm + high humidity + heavy rain
        ctrl.Rule(temperature['warm'] & humidity['high'] & confidence['medium'],     risk['high']),
        ctrl.Rule(confidence['high']  & humidity['high'] & rainfall['moderate'],     risk['high']),
        ctrl.Rule(temperature['warm'] & rainfall['heavy'] & confidence['medium'],    risk['high']),

        # ── VERY HIGH RISK ───────────────────────────────────────────

        # Foot Rot perfect storm: warm + very high humidity + heavy rain + high confidence
        ctrl.Rule(temperature['warm'] & humidity['high'] & rainfall['heavy'] & confidence['high'],    risk['very_high']),
        ctrl.Rule(temperature['warm'] & humidity['high'] & rainfall['moderate'] & confidence['high'], risk['very_high']),
        ctrl.Rule(confidence['high']  & humidity['high'] & rainfall['heavy'],                         risk['very_high']),

        # Pollution Disease severe outbreak
        ctrl.Rule(temperature['warm'] & humidity['medium'] & rainfall['heavy'] & confidence['high'],  risk['very_high']),

        # Any disease with extreme humidity + high confidence
        ctrl.Rule(humidity['high'] & confidence['high'] & rainfall['heavy'],                          risk['very_high']),
    ]

    system    = ctrl.ControlSystem(rules)
    simulator = ctrl.ControlSystemSimulation(system)
    return simulator


# Build simulator once at module load (not on every request)
_simulator = _build_system()


# ═══════════════════════════════════════════════════════════════════
#  PUBLIC FUNCTION — called from app.py
# ═══════════════════════════════════════════════════════════════════

def calculate_risk(temperature_val, humidity_val, rainfall_val, confidence_val):
    """
    Calculate disease risk using fuzzy logic.
    Tuned for: Foot Rot, Pollution Disease, Slow Decline.

    Args:
        temperature_val : float — temperature in °C  (from Open-Meteo)
        humidity_val    : float — humidity in %       (from Open-Meteo)
        rainfall_val    : float — rainfall in mm      (from Open-Meteo)
        confidence_val  : float — ML model confidence (0.0 – 1.0)

    Returns:
        Tuple (score: float, label: str)
        score : 0.0 – 10.0
        label : 'No Risk' | 'Low' | 'Moderate' | 'High' | 'Very High'
    """
    try:
        # Clamp all inputs to valid universe ranges
        temperature_val = float(np.clip(temperature_val, 0,    44))
        humidity_val    = float(np.clip(humidity_val,    0,   100))
        rainfall_val    = float(np.clip(rainfall_val,    0,   200))
        confidence_val  = float(np.clip(confidence_val,  0.0, 1.0))

        _simulator.input['temperature'] = temperature_val
        _simulator.input['humidity']    = humidity_val
        _simulator.input['rainfall']    = rainfall_val
        _simulator.input['confidence']  = confidence_val

        _simulator.compute()

        score = round(float(_simulator.output['risk']), 2)
        label = _get_label(score)
        return score, label

    except Exception as e:
        print(f"[FuzzyLogic] Error: {e}")
        # Simple fallback based on confidence only
        fallback = round(float(confidence_val) * 6, 2)
        return fallback, _get_label(fallback)


def _get_label(score):
    """Map numeric score to risk label."""
    if score <= 2:   return 'No Risk'
    elif score <= 4: return 'Low'
    elif score <= 6: return 'Moderate'
    elif score <= 8: return 'High'
    else:            return 'Very High'


# ═══════════════════════════════════════════════════════════════════
#  TEST — python fuzzy_logic.py
# ═══════════════════════════════════════════════════════════════════

if __name__ == '__main__':
    print("\n" + "=" * 68)
    print("  PEPPER GUARD — FUZZY RISK TEST")
    print("=" * 68)

    tests = [
        # Foot Rot scenarios
        (28, 92, 160, 0.95, 'FOOT ROT     — Warm + very humid + heavy rain + high conf'),
        (27, 85, 90,  0.80, 'FOOT ROT     — Warm + high humidity + moderate rain'),
        (26, 78, 50,  0.60, 'FOOT ROT     — Warm + rising humidity'),

        # Pollution Disease scenarios
        (28, 70, 70,  0.85, 'POLL.DISEASE — Warm + medium humidity + moderate rain'),
        (30, 65, 40,  0.75, 'POLL.DISEASE — Hot + medium humidity + low rain'),

        # Slow Decline scenarios
        (32, 35, 5,   0.88, 'SLOW DECLINE — Hot + very dry + high confidence'),
        (30, 42, 10,  0.70, 'SLOW DECLINE — Hot + low humidity + dry'),

        # Low/no risk scenarios
        (20, 45, 10,  0.30, 'NO RISK      — Cool + dry + low confidence'),
        (18, 40, 5,   0.20, 'NO RISK      — Very cool + very dry'),
    ]

    print(f"\n{'Temp':>5} {'Humid':>6} {'Rain':>6} {'Conf':>6} {'Score':>6}  Label        Scenario")
    print("-" * 100)

    for temp, hum, rain, conf, desc in tests:
        score, label = calculate_risk(temp, hum, rain, conf)
        print(f"{temp:>5}°C {hum:>5}%  {rain:>5}mm  {conf:>5.2f}  {score:>5.2f}  {label:<12} {desc}")