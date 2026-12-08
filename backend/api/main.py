
import sys
from pathlib import Path
from typing import Optional

from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field

ENGINE_PATH = Path(__file__).resolve().parent.parent / "quantum_engine"
sys.path.insert(0, str(ENGINE_PATH))

from simulator import QuantumSimulator
from gates import H
from circuit import QuantumCircuit


app = FastAPI(
    title="QUANTOVA API",
    description="Advanced Quantum Computing Simulation Platform",
    version="2.0.0"
)

# Enable frontend access to the API
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=False,
    allow_methods=["*"],
    allow_headers=["*"],
)


class SimulationRequest(BaseModel):
    num_qubits: int = Field(default=2, ge=1, le=10)
    shots: int = Field(default=1000, ge=1, le=100000)


class GateOperation(BaseModel):
    gate: str
    target: int
    control: Optional[int] = None
    theta: Optional[float] = None


class CircuitRequest(BaseModel):
    num_qubits: int = Field(default=2, ge=1, le=10)
    shots: int = Field(default=1000, ge=1, le=100000)
    operations: list[GateOperation] = Field(
        default_factory=list,
        max_length=100
    )


@app.get("/")
def home():
    return {
        "project": "QUANTOVA",
        "version": "2.0.0",
        "status": "ONLINE",
        "message": "Quantum Simulation API is running"
    }


@app.get("/health")
def health():
    return {"status": "healthy"}


@app.post("/simulate/bell")
def simulate_bell(request: SimulationRequest):

    if request.num_qubits != 2:
        raise HTTPException(
            status_code=400,
            detail="Bell-state experiment requires exactly 2 qubits."
        )

    simulator = QuantumSimulator(2)

    simulator.apply_gate(H, 0)
    simulator.apply_cnot(0, 1)

    results = simulator.measure(shots=request.shots)

    return {
        "experiment": "Bell State",
        "qubits": 2,
        "shots": request.shots,
        "statevector": [
            [float(a.real), float(a.imag)]
            for a in simulator.state
        ],
        "probabilities": simulator.probabilities().tolist(),
        "measurement_results": results
    }


@app.post("/simulate/circuit")
def simulate_circuit(request: CircuitRequest):

    try:
        qc = QuantumCircuit(request.num_qubits)

        for operation in request.operations:

            gate = operation.gate.upper()

            if gate == "CNOT":

                if operation.control is None:
                    raise ValueError("CNOT requires a control qubit.")

                qc.cnot(
                    operation.control,
                    operation.target
                )

            elif gate in ["X", "Y", "Z", "H", "S", "T"]:

                qc.add_gate(gate, operation.target)

            elif gate in ["RX", "RY", "RZ"]:

                if operation.theta is None:
                    raise ValueError(
                        f"{gate} requires a rotation angle."
                    )

                qc.add_gate(
                    gate,
                    operation.target,
                    operation.theta
                )

            else:
                raise ValueError(f"Unsupported gate: {gate}")

        results = qc.run(
            shots=request.shots
        )

        return {
            "project": "QUANTOVA",
            "experiment": "Custom Quantum Circuit",
            **results
        }

    except ValueError as error:
        raise HTTPException(
            status_code=400,
            detail=str(error)
        )
