# CTG Web Application

This project is a **Cardiotocography (CTG) analysis web app** built with Flask and Plotly.

### Features

- File upload: `.dat` files (with optional `.hea` headers)
- Signal processing:
  - Median filtering
  - Bandpass filtering (optional)
  - Linear interpolation
- Visualizations:
  - Raw FHR with baseline overlay
  - Variability component plot
  - FHR distribution histogram
  - Feature summary plots
- Analysis:
  - Mean, STV, LTV calculations
  - Acceleration/deceleration detection
  - Variability classification
- Diagnosis:
  - Normal / Suspect / Pathological
  - Color-coded results
- Responsive UI with Bootstrap and Plotly

### Run

```bash
cd backend
python app.py

