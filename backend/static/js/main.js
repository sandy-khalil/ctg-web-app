function uploadFile() {
    const fileInput = document.getElementById("fileInput");
    if (!fileInput.files.length) {
        alert("Please select a file");
        return;
    }

    const formData = new FormData();
    formData.append("file", fileInput.files[0]);

    fetch("/upload", {
        method: "POST",
        body: formData
    })
    .then(res => res.json())
    .then(data => {
        if (data.error) {
            alert(data.error);
            return;
        }

        // 1️⃣ Raw FHR + baseline overlay
        Plotly.newPlot("rawPlot", [
            { y: data.fhr_filtered, name: "Filtered FHR", type: 'scatter' },
            { y: data.fhr_raw, name: "Raw FHR", type: 'scatter' }
        ], { title: "Raw FHR & Baseline Overlay" });

        // 2️⃣ Short-Term Variability (STV)
        const stvArray = [];
        for (let i = 1; i < data.fhr_filtered.length; i++) {
            stvArray.push(Math.abs(data.fhr_filtered[i] - data.fhr_filtered[i-1]));
        }
        Plotly.newPlot("varPlot", [
            { y: stvArray, type: 'scatter', name: 'STV' }
        ], { title: "Short-Term Variability" });

        // 3️⃣ FHR distribution histogram
        Plotly.newPlot("histPlot", [
            { x: data.fhr_filtered, type: 'histogram', nbinsx: 50, marker: { color: 'skyblue' } }
        ], { title: "FHR Distribution Histogram" });

        // 4️⃣ Feature summary bar chart
        const features = ['Mean FHR', 'STV', 'LTV', 'Accelerations', 'Decelerations'];
        const values = [data.mean_fhr, data.stv, data.ltv, data.num_accel, data.num_decel];
        Plotly.newPlot("featurePlot", [
            { x: features, y: values, type: 'bar', marker: { color: 'orange' } }
        ], { title: "CTG Feature Summary" });

        // Feature list
        document.getElementById("featureList").innerHTML = `
            <li>Mean FHR: ${data.mean_fhr.toFixed(2)}</li>
            <li>STV: ${data.stv.toFixed(2)}</li>
            <li>LTV: ${data.ltv.toFixed(2)}</li>
            <li>Accelerations: ${data.num_accel}</li>
            <li>Decelerations: ${data.num_decel}</li>
            <li>Variability Level: ${data.variability_level}</li>
        `;

        // Diagnosis
        document.getElementById("diagnosisText").innerHTML =
            `<b>Diagnosis: ${data.diagnosis}</b>`;
    })
    .catch(err => console.error(err));
}
