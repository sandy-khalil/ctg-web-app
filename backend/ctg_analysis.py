import wfdb
import numpy as np
from scipy.signal import medfilt
from pandas import Series

def analyze_ctg(record_name):
    # Load CTG record
    record = wfdb.rdrecord(record_name)
    fhr_raw = record.p_signal[:, 0]

    # Clean signal
    fhr_raw[fhr_raw <= 0] = np.nan
    fhr_interp = Series(fhr_raw).interpolate().to_numpy()

    # Filter signal (baseline extraction)
    fhr_filtered = medfilt(fhr_interp, kernel_size=5)

    # Feature extraction
    mean_fhr = np.mean(fhr_filtered)
    stv = np.mean(np.abs(np.diff(fhr_filtered)))  # short-term variability
    ltv = np.std(fhr_filtered)                     # long-term variability
    variability = ltv

    # Acceleration / Deceleration detection
    accel_thresh = 15
    decel_thresh = 15
    diff_signal = np.diff(fhr_filtered)
    num_accel = int(np.sum(diff_signal > accel_thresh))
    num_decel = int(np.sum(diff_signal < -decel_thresh))

    # Variability level
    variability_level = "LOW" if variability < 5 else "MODERATE"

    # Decision logic
    if (mean_fhr < 110 or mean_fhr > 160) and stv < 3 and variability_level == "LOW":
        condition = "PATHOLOGICAL"
    elif stv < 3 or variability_level == "LOW":
        condition = "SUSPECT"
    else:
        condition = "NORMAL"

    return {
        "fhr_raw": fhr_interp.tolist(),
        "fhr_filtered": fhr_filtered.tolist(),
        "mean_fhr": mean_fhr,
        "stv": stv,
        "ltv": ltv,
        "num_accel": num_accel,
        "num_decel": num_decel,
        "variability": variability,
        "variability_level": variability_level,
        "diagnosis": condition
    }
