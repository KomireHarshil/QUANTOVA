
let quantumCircuit = [];

const gateDescriptions = {
    H: "Creates superposition: an equal chance of measuring 0 or 1 when applied to |0⟩.",
    X: "Flips the qubit between 0 and 1.",
    Y: "Flips the qubit and changes its quantum phase.",
    Z: "Changes the phase of the |1⟩ state.",
    S: "Applies a phase change to the |1⟩ state.",
    T: "Applies a smaller phase change to the |1⟩ state.",
    CNOT: "Flips the target qubit when the control qubit is 1."
};

const gateNames = {
    H: "Hadamard",
    X: "Pauli-X",
    Y: "Pauli-Y",
    Z: "Pauli-Z",
    S: "Phase S",
    T: "T Gate",
    CNOT: "Controlled-NOT"
};


// ==========================================
// GATE AND QUBIT CONTROLS
// ==========================================

document.getElementById("gate").addEventListener("change", function () {
    const isCNOT = this.value === "CNOT";

    document.getElementById("control-container").style.display =
        isCNOT ? "block" : "none";
});

document.getElementById("qubits").addEventListener("change", function () {
    updateQubitOptions();
});


function updateQubitOptions() {
    const qubits = Number(document.getElementById("qubits").value);
    const target = document.getElementById("target");
    const control = document.getElementById("control");

    target.innerHTML = "";
    control.innerHTML = "";

    for (let i = 0; i < qubits; i++) {
        target.add(new Option("Qubit " + i, i));
        control.add(new Option("Qubit " + i, i));
    }

    if (qubits < 2 && document.getElementById("gate").value === "CNOT") {
        document.getElementById("gate").value = "H";
        document.getElementById("control-container").style.display = "none";
    }

    quantumCircuit = quantumCircuit.filter(operation =>
        operation.target < qubits &&
        (operation.gate !== "CNOT" || operation.control < qubits)
    );

    updateCircuitDisplay();
}


// ==========================================
// ADD QUANTUM GATE
// ==========================================

function addGate() {
    const gate = document.getElementById("gate").value;
    const qubits = Number(document.getElementById("qubits").value);
    const target = Number(document.getElementById("target").value);
    const control = Number(document.getElementById("control").value);

    if (gate === "CNOT") {
        if (qubits < 2) {
            alert("CNOT requires at least 2 qubits.");
            return;
        }

        if (target === control) {
            alert("Control and target qubits must be different.");
            return;
        }
    }

    quantumCircuit.push({
        gate: gate,
        target: target,
        control: gate === "CNOT" ? control : null,
        theta: 0
    });

    updateCircuitDisplay();
}


// ==========================================
// DISPLAY QUANTUM CIRCUIT
// ==========================================

function updateCircuitDisplay() {
    const circuitList = document.getElementById("circuit-list");

    if (quantumCircuit.length === 0) {
        circuitList.innerHTML = "<p>Your added gates will appear here.</p>";
        drawVisualCircuit();
        drawBlochSpheres();
        return;
    }

    circuitList.innerHTML = quantumCircuit.map((operation, index) => {
        const gateName = gateNames[operation.gate];

        let details = `Target: Qubit ${operation.target}`;

        if (operation.gate === "CNOT") {
            details = `Control: Qubit ${operation.control} → Target: Qubit ${operation.target}`;
        }

        return `
            <div class="circuit-item">
                <div>
                    <strong>${index + 1}. ${gateName}</strong>
                    <p>${details}</p>
                </div>
                <button class="remove-gate"
                    type="button"
                    onclick="removeGate(${index})">
                    Remove
                </button>
            </div>
        `;
    }).join("");

    drawVisualCircuit();
    drawBlochSpheres();
}


// ==========================================
// VISUAL QUANTUM CIRCUIT
// ==========================================

function drawVisualCircuit() {
    const visualCircuit = document.getElementById("visual-circuit");

    if (!visualCircuit) return;

    const qubits = Number(document.getElementById("qubits").value);

    if (quantumCircuit.length === 0) {
        visualCircuit.innerHTML =
            "<p>Your visual circuit will appear here after adding gates.</p>";
        return;
    }

    const cellWidth = 75;
    const leftSpace = 95;
    const topSpace = 35;
    const rowGap = 75;

    const width = leftSpace + quantumCircuit.length * cellWidth + 25;
    const height = topSpace * 2 + (qubits - 1) * rowGap + 20;

    let svg = `
        <svg
            width="${width}"
            height="${height}"
            viewBox="0 0 ${width} ${height}"
            xmlns="http://www.w3.org/2000/svg"
            role="img"
            aria-label="Visual quantum circuit diagram"
        >
    `;

    for (let q = 0; q < qubits; q++) {
        const y = topSpace + q * rowGap;

        svg += `
            <text x="5" y="${y + 5}"
                fill="#38bdf8"
                font-size="13"
                font-weight="bold">
                Qubit ${q}
            </text>

            <line x1="${leftSpace - 10}" y1="${y}"
                x2="${width - 10}" y2="${y}"
                stroke="#94a3b8"
                stroke-width="2"/>
        `;
    }

    quantumCircuit.forEach((operation, index) => {
        const x = leftSpace + index * cellWidth + cellWidth / 2;

        if (operation.gate === "CNOT") {
            const controlY = topSpace + operation.control * rowGap;
            const targetY = topSpace + operation.target * rowGap;

            svg += `
                <line x1="${x}" y1="${controlY}"
                    x2="${x}" y2="${targetY}"
                    stroke="#38bdf8"
                    stroke-width="3"/>

                <circle cx="${x}" cy="${controlY}"
                    r="7" fill="#38bdf8"/>

                <circle cx="${x}" cy="${targetY}"
                    r="13"
                    fill="#111c2e"
                    stroke="#38bdf8"
                    stroke-width="2"/>

                <line x1="${x - 8}" y1="${targetY}"
                    x2="${x + 8}" y2="${targetY}"
                    stroke="#38bdf8" stroke-width="2"/>

                <line x1="${x}" y1="${targetY - 8}"
                    x2="${x}" y2="${targetY + 8}"
                    stroke="#38bdf8" stroke-width="2"/>
            `;
        } else {
            const y = topSpace + operation.target * rowGap;

            svg += `
                <rect
                    x="${x - 20}"
                    y="${y - 20}"
                    width="40"
                    height="40"
                    rx="6"
                    fill="#164e63"
                    stroke="#38bdf8"
                    stroke-width="2"
                />

                <text
                    x="${x}"
                    y="${y + 5}"
                    fill="white"
                    font-size="15"
                    font-weight="bold"
                    text-anchor="middle"
                >${operation.gate}</text>
            `;
        }

        svg += `
            <text x="${x}" y="${height - 5}"
                fill="#94a3b8"
                font-size="10"
                text-anchor="middle">
                ${index + 1}
            </text>
        `;
    });

    svg += "</svg>";

    visualCircuit.innerHTML = `
        <div class="visual-circuit-inner">
            ${svg}
        </div>
        <p class="circuit-caption">
            Gate sequence: ${quantumCircuit.length} operations
        </p>
    `;
}


// ==========================================
// BLOCH SPHERE SIMULATION
// ==========================================

function complex(re, im = 0) {
    return { re, im };
}

function complexAdd(a, b) {
    return complex(a.re + b.re, a.im + b.im);
}

function complexMultiply(a, b) {
    return complex(
        a.re * b.re - a.im * b.im,
        a.re * b.im + a.im * b.re
    );
}

function complexConjugate(a) {
    return complex(a.re, -a.im);
}

function complexMagnitudeSquared(a) {
    return a.re * a.re + a.im * a.im;
}


function getGateMatrix(gate) {
    const zero = complex(0);
    const one = complex(1);
    const minusOne = complex(-1);
    const imaginary = complex(0, 1);
    const minusImaginary = complex(0, -1);
    const root = 1 / Math.sqrt(2);

    switch (gate) {
        case "H":
            return [
                [complex(root), complex(root)],
                [complex(root), complex(-root)]
            ];

        case "X":
            return [
                [zero, one],
                [one, zero]
            ];

        case "Y":
            return [
                [zero, minusImaginary],
                [imaginary, zero]
            ];

        case "Z":
            return [
                [one, zero],
                [zero, minusOne]
            ];

        case "S":
            return [
                [one, zero],
                [zero, imaginary]
            ];

        case "T":
            return [
                [one, zero],
                [zero, complex(Math.SQRT1_2, Math.SQRT1_2)]
            ];

        default:
            return null;
    }
}


function applyBlochGate(state, matrix, target, numQubits) {
    const bit = 1 << (numQubits - 1 - target);
    const updated = state.map(amplitude =>
        complex(amplitude.re, amplitude.im)
    );

    for (let i = 0; i < state.length; i++) {
        if ((i & bit) !== 0) continue;

        const j = i | bit;

        const first = complexAdd(
            complexMultiply(matrix[0][0], state[i]),
            complexMultiply(matrix[0][1], state[j])
        );

        const second = complexAdd(
            complexMultiply(matrix[1][0], state[i]),
            complexMultiply(matrix[1][1], state[j])
        );

        updated[i] = first;
        updated[j] = second;
    }

    return updated;
}


function applyBlochCNOT(state, control, target, numQubits) {
    const controlBit = 1 << (numQubits - 1 - control);
    const targetBit = 1 << (numQubits - 1 - target);

    const updated = state.map(amplitude =>
        complex(amplitude.re, amplitude.im)
    );

    for (let i = 0; i < state.length; i++) {
        const controlIsOne = (i & controlBit) !== 0;
        const targetIsZero = (i & targetBit) === 0;

        if (controlIsOne && targetIsZero) {
            const j = i | targetBit;

            updated[i] = complex(state[j].re, state[j].im);
            updated[j] = complex(state[i].re, state[i].im);
        }
    }

    return updated;
}


function calculateBlochState() {
    const numQubits = Number(document.getElementById("qubits").value);
    const dimension = 1 << numQubits;

    let state = Array.from(
        { length: dimension },
        () => complex(0)
    );

    state[0] = complex(1);

    for (const operation of quantumCircuit) {
        if (operation.gate === "CNOT") {
            state = applyBlochCNOT(
                state,
                operation.control,
                operation.target,
                numQubits
            );
        } else {
            const matrix = getGateMatrix(operation.gate);

            if (matrix) {
                state = applyBlochGate(
                    state,
                    matrix,
                    operation.target,
                    numQubits
                );
            }
        }
    }

    return { state, numQubits };
}


function calculateBlochVector(state, numQubits, target) {
    const bit = 1 << (numQubits - 1 - target);

    let x = 0;
    let y = 0;
    let z = 0;

    for (let i = 0; i < state.length; i++) {
        if ((i & bit) !== 0) continue;

        const j = i | bit;

        const a = state[i];
        const b = state[j];

        const product = complexMultiply(
            complexConjugate(a),
            b
        );

        x += 2 * product.re;
        y += 2 * product.im;

        z += complexMagnitudeSquared(a);
        z -= complexMagnitudeSquared(b);
    }

    return { x, y, z };
}


function drawBlochSpheres() {
    const container = document.getElementById("bloch-sphere");

    if (!container) return;

    const { state, numQubits } = calculateBlochState();

    let html = "";

    for (let q = 0; q < numQubits; q++) {
        const vector = calculateBlochVector(state, numQubits, q);

        const length = Math.sqrt(
            vector.x * vector.x +
            vector.y * vector.y +
            vector.z * vector.z
        );

        const cx = 130;
        const cy = 115;
        const radius = 78;

        const screenX = cx + radius * (
            vector.x * 0.85 + vector.y * 0.30
        );

        const screenY = cy - radius * (
            vector.z * 0.85 - vector.y * 0.30
        );

        let vectorHTML = "";

        if (length > 0.0001) {
            vectorHTML = `
                <line
                    x1="${cx}" y1="${cy}"
                    x2="${screenX}" y2="${screenY}"
                    stroke="#38bdf8"
                    stroke-width="4"
                    stroke-linecap="round"
                />
                <circle
                    cx="${screenX}"
                    cy="${screenY}"
                    r="6"
                    fill="#38bdf8"
                />
            `;
        } else {
            vectorHTML = `
                <circle cx="${cx}" cy="${cy}"
                    r="5" fill="#38bdf8"/>
            `;
        }

        const explanation = length < 0.0001
            ? "This qubit has no definite individual direction. It may be entangled with another qubit."
            : `Bloch vector: X = ${vector.x.toFixed(2)}, Y = ${vector.y.toFixed(2)}, Z = ${vector.z.toFixed(2)}.`;

        html += `
            <div class="bloch-qubit">
                <h4>Qubit ${q}</h4>

                <svg
                    class="bloch-svg"
                    viewBox="0 0 260 230"
                    role="img"
                    aria-label="Bloch sphere for qubit ${q}"
                >
                    <circle
                        cx="${cx}" cy="${cy}" r="${radius}"
                        fill="#10243a"
                        fill-opacity="0.45"
                        stroke="#38bdf8"
                        stroke-width="2"
                    />

                    <ellipse
                        cx="${cx}" cy="${cy}"
                        rx="${radius}" ry="24"
                        fill="none"
                        stroke="#64748b"
                        stroke-width="1.5"
                    />

                    <line
                        x1="${cx - radius - 12}" y1="${cy}"
                        x2="${cx + radius + 12}" y2="${cy}"
                        stroke="#94a3b8"
                        stroke-width="1.5"
                    />

                    <line
                        x1="${cx}" y1="${cy - radius - 12}"
                        x2="${cx}" y2="${cy + radius + 12}"
                        stroke="#94a3b8"
                        stroke-width="1.5"
                    />

                    <line
                        x1="${cx - 45}" y1="${cy + 45}"
                        x2="${cx + 45}" y2="${cy - 45}"
                        stroke="#64748b"
                        stroke-width="1"
                        stroke-dasharray="4 4"
                    />

                    <text x="${cx + radius + 15}" y="${cy + 5}"
                        fill="#38bdf8" font-size="12">X</text>

                    <text x="${cx - 5}" y="${cy - radius - 17}"
                        fill="#38bdf8" font-size="12">Z</text>

                    <text x="${cx + 48}" y="${cy - 48}"
                        fill="#38bdf8" font-size="12">Y</text>

                    <text x="${cx - 5}" y="${cy - radius + 12}"
                        fill="#e2e8f0" font-size="10">|0⟩</text>

                    <text x="${cx - 5}" y="${cy + radius + 16}"
                        fill="#e2e8f0" font-size="10">|1⟩</text>

                    ${vectorHTML}
                </svg>

                <p class="bloch-values">
                    X: ${vector.x.toFixed(3)} |
                    Y: ${vector.y.toFixed(3)} |
                    Z: ${vector.z.toFixed(3)}
                </p>

                <p class="bloch-description">
                    ${explanation}
                </p>
            </div>
        `;
    }

    container.innerHTML = html;

    const stateText = document.getElementById("bloch-state");
    const explanationText = document.getElementById("bloch-explanation");

    if (stateText) {
        stateText.textContent = `Current State: ${numQubits} qubit(s)`;
    }

    if (explanationText) {
        explanationText.textContent =
            quantumCircuit.length === 0
                ? "Initial state: all qubits start in |0⟩."
                : "The Bloch Spheres update automatically as you add or remove gates.";
    }
}


// ==========================================
// REMOVE AND CLEAR GATES
// ==========================================

function removeGate(index) {
    quantumCircuit.splice(index, 1);
    updateCircuitDisplay();
}

function clearCircuit() {
    quantumCircuit = [];
    updateCircuitDisplay();

    document.getElementById("results").innerHTML = `
        <h3>Circuit Cleared</h3>
        <p>Your circuit is empty. Add gates to create a new experiment.</p>
    `;
}


// ==========================================
// RUN QUANTUM SIMULATION
// ==========================================

async function runSimulation() {
    const results = document.getElementById("results");

    const qubits = Number(document.getElementById("qubits").value);
    const shots = Number(document.getElementById("shots").value);

    if (quantumCircuit.length === 0) {
        results.innerHTML = `
            <h3>No Gates Added</h3>
            <p>Please add at least one quantum gate before running the experiment.</p>
        `;
        return;
    }

    if (!Number.isInteger(shots) || shots < 1 || shots > 10000) {
        results.innerHTML = `
            <h3>Invalid Input</h3>
            <p>Please enter between 1 and 10,000 measurement shots.</p>
        `;
        return;
    }

    results.innerHTML = `
        <h3>Running Quantum Experiment...</h3>
        <p>QUANTOVA is calculating your circuit. Please wait.</p>
    `;

    const circuit = {
        num_qubits: qubits,
        shots: shots,
        operations: quantumCircuit
    };

    try {
        const response = await fetch(
            "https://quantova-iho8.onrender.com/simulate/circuit",
            {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify(circuit)
            }
        );

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.detail || "Simulation failed");
        }

        displaySimpleResults(data, shots);

    } catch (error) {

        const connectionLost =
            error instanceof TypeError ||
            error.name === "NetworkError";

        if (connectionLost) {
            results.innerHTML = `
                <div class="professional-dashboard">
                    <div class="dashboard-header">
                        <div>
                            <span class="dashboard-label">SYSTEM STATUS</span>
                            <h2>CONNECTION LOST</h2>
                            <p>
                                QUANTOVA simulation engine is currently unavailable.
                            </p>
                        </div>
                        <div class="success-indicator"
                             style="color:#f87171">
                            ● OFFLINE
                        </div>
                    </div>

                    <div class="explanation-box">
                        <h3>Backend Connection Unavailable</h3>
                        <p>
                            Please start the Python backend and try again.
                            Make sure the backend server is running.
                        </p>
                    </div>
                </div>
            `;
        } else {
            results.innerHTML = `
                <h3>SIMULATION FAILED</h3>
                <p>${escapeHTML(error.message)}</p>
                <p>Please check your circuit and try again.</p>
            `;
        }
    }
}


// ==========================================
// PROFESSIONAL RESULTS DASHBOARD
// ==========================================

function displaySimpleResults(data, shots) {
    const results = document.getElementById("results");
    const measurements = data.measurements || {};
    const probabilities = data.probabilities || [];

    const total = Object.values(measurements)
        .reduce((sum, count) => sum + Number(count), 0);

    const qubits = Number(data.num_qubits || 1);
    const gateCount = quantumCircuit.length;

    const operationNames = quantumCircuit
        .map(operation => gateNames[operation.gate])
        .join(" → ");

    let measurementHTML = "";

    const sortedResults = Object.entries(measurements)
        .sort((a, b) => Number(b[1]) - Number(a[1]));

    sortedResults.forEach(([state, count]) => {
        const percentage = total > 0
            ? (Number(count) / total) * 100
            : 0;

        measurementHTML += `
            <div class="measurement-item dashboard-measurement">
                <div class="measurement-heading">
                    <strong>|${escapeHTML(state)}⟩</strong>
                    <strong>${percentage.toFixed(2)}%</strong>
                </div>

                <div class="progress-track">
                    <div class="progress-fill dashboard-bar"
                         style="width:${percentage}%">
                    </div>
                </div>

                <p>${Number(count).toLocaleString()} measurements</p>
            </div>
        `;
    });

    let probabilityHTML = "";
    let chartSegments = [];
    let currentAngle = 0;

    probabilities.forEach((probability, index) => {
        const percentage = Math.max(0, Number(probability) * 100);

        if (percentage <= 0) return;

        const endAngle = currentAngle + percentage * 3.6;

        chartSegments.push(
            `${dashboardColor(index)} ${currentAngle}deg ${endAngle}deg`
        );

        currentAngle = endAngle;

        const state = index.toString(2).padStart(qubits, "0");

        probabilityHTML += `
            <div class="probability-card">
                <span>State |${state}⟩</span>
                <strong>${percentage.toFixed(2)}%</strong>
            </div>
        `;
    });

    const chartBackground = chartSegments.length
        ? `conic-gradient(${chartSegments.join(", ")})`
        : "conic-gradient(#263449 0deg 360deg)";

    const explanations = quantumCircuit.map((operation, index) => {
        let explanation = gateDescriptions[operation.gate];

        if (operation.gate === "CNOT") {
            explanation += ` Control: Qubit ${operation.control}, Target: Qubit ${operation.target}.`;
        }

        return `
            <div class="dashboard-step">
                <span class="step-number">${index + 1}</span>
                <div>
                    <strong>${gateNames[operation.gate]}</strong>
                    <p>${explanation}</p>
                </div>
            </div>
        `;
    }).join("");

    results.innerHTML = `
        <div class="simple-results professional-dashboard">

            <div class="dashboard-header">
                <div>
                    <span class="dashboard-label">SIMULATION REPORT</span>
                    <h2>QUANTUM SIMULATION SUCCESSFUL</h2>
                    <p>Your quantum circuit has been simulated successfully.</p>
                </div>
                <div class="success-indicator">✓ SUCCESS</div>
            </div>

            <div class="result-summary dashboard-stats">

                <div class="summary-card">
                    <span>⚛</span>
                    <h4>Active Qubits</h4>
                    <strong>${qubits}</strong>
                </div>

                <div class="summary-card">
                    <span>◈</span>
                    <h4>Quantum Gates</h4>
                    <strong>${gateCount}</strong>
                </div>

                <div class="summary-card">
                    <span>◎</span>
                    <h4>Total Measurements</h4>
                    <strong>${total.toLocaleString()}</strong>
                </div>

                <div class="summary-card">
                    <span>◉</span>
                    <h4>Requested Shots</h4>
                    <strong>${Number(shots).toLocaleString()}</strong>
                </div>

            </div>

            <div class="dashboard-section">
                <h3>Measurement Distribution</h3>
                <p class="dashboard-subtitle">
                    Observed quantum states from your simulation
                </p>

                ${measurementHTML || "<p>No measurement data available.</p>"}
            </div>

            <div class="dashboard-section probability-section">
                <h3>Quantum State Probabilities</h3>
                <p class="dashboard-subtitle">
                    Theoretical probability of each computational basis state
                </p>

                <div class="probability-layout">
                    <div class="probability-chart"
                         style="background:${chartBackground}">
                        <div class="chart-center">
                            <strong>${qubits}</strong>
                            <span>QUBITS</span>
                        </div>
                    </div>

                    <div class="probability-legend">
                        ${probabilityHTML || "<p>No probability data available.</p>"}
                    </div>
                </div>
            </div>

            <div class="dashboard-section">
                <h3>Experiment Configuration</h3>

                <div class="configuration-card">
                    <span>Gate sequence</span>
                    <strong>${escapeHTML(operationNames)}</strong>
                </div>

                <div class="configuration-card">
                    <span>Qubit count</span>
                    <strong>${qubits}</strong>
                </div>

                <div class="configuration-card">
                    <span>Measurement shots</span>
                    <strong>${Number(shots).toLocaleString()}</strong>
                </div>
            </div>

            <div class="dashboard-section">
                <h3>Quantum Operation Analysis</h3>
                <p class="dashboard-subtitle">
                    Understand what happened at every step
                </p>

                <div class="dashboard-steps">
                    ${explanations}
                </div>
            </div>

            <div class="dashboard-footer">
                <strong>QUANTOVA | ADVANCED QUANTUM SIMULATION</strong>
                <p>
                    This platform uses classical numerical simulation
                    to explore quantum computing concepts. It does not
                    use physical quantum hardware.
                </p>
            </div>

        </div>
    `;
}


// ==========================================
// DASHBOARD CHART COLORS
// ==========================================

function dashboardColor(index) {
    const colors = [
        "#22d3ee",
        "#a855f7",
        "#168cff",
        "#f59e0b",
        "#10b981",
        "#ec4899",
        "#6366f1",
        "#f97316",
        "#14b8a6",
        "#e879f9",
        "#84cc16",
        "#f43f5e",
        "#0ea5e9",
        "#c084fc",
        "#facc15",
        "#64748b"
    ];

    return colors[index % colors.length];
}


// ==========================================
// HTML SECURITY HELPER
// ==========================================

function escapeHTML(value) {
    return String(value).replace(/[&<>"']/g, character => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;"
    })[character]);
}


// ==========================================
// LOAD READY-MADE QUANTUM EXPERIMENTS
// ==========================================

function loadExperiment(name) {
    const qubitsSelect = document.getElementById("qubits");
    const gateSelect = document.getElementById("gate");
    const controlContainer = document.getElementById("control-container");
    const results = document.getElementById("results");

    const experiments = {
        superposition: {
            qubits: 1,
            operations: [
                { gate: "H", target: 0, control: null, theta: 0 }
            ],
            message: "Hadamard creates an equal probability of measuring |0⟩ or |1⟩."
        },

        entanglement: {
            qubits: 2,
            operations: [
                { gate: "H", target: 0, control: null, theta: 0 },
                { gate: "CNOT", target: 1, control: 0, theta: 0 }
            ],
            message: "Hadamard and CNOT create correlated quantum states."
        },

        interference: {
            qubits: 1,
            operations: [
                { gate: "H", target: 0, control: null, theta: 0 },
                { gate: "Z", target: 0, control: null, theta: 0 },
                { gate: "H", target: 0, control: null, theta: 0 }
            ],
            message: "H → Z → H transforms the initial |0⟩ state into |1⟩."
        }
    };

    const experiment = experiments[name];

    if (!experiment) {
        alert("Experiment not found!");
        return;
    }

    qubitsSelect.value = String(experiment.qubits);

    quantumCircuit = experiment.operations.map(operation => ({
        ...operation
    }));

    gateSelect.value = "H";
    controlContainer.style.display = "none";

    updateQubitOptions();
    updateCircuitDisplay();

    results.innerHTML = `
        <h3>Experiment Loaded Successfully!</h3>
        <p>${escapeHTML(experiment.message)}</p>
        <p>Click Run Simulation to see the results.</p>
    `;

    document.getElementById("simulator").scrollIntoView({
        behavior: "smooth"
    });
}


// ==========================================
// INITIALIZE WEBSITE
// ==========================================

updateQubitOptions();
