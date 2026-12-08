
from simulator import QuantumSimulator
from gates import X, Y, Z, H, S, T, RX, RY, RZ


class QuantumCircuit:

    def __init__(self, num_qubits):

        if not isinstance(num_qubits, int) or isinstance(num_qubits, bool):
            raise ValueError("Number of qubits must be an integer.")

        if not 1 <= num_qubits <= 10:
            raise ValueError("Qubits must be between 1 and 10.")

        self.num_qubits = num_qubits
        self.operations = []

    def add_gate(self, gate_name, target, theta=None):

        if not 0 <= target < self.num_qubits:
            raise ValueError("Invalid target qubit.")

        valid_gates = ["X", "Y", "Z", "H", "S", "T",
                       "RX", "RY", "RZ"]

        if gate_name not in valid_gates:
            raise ValueError("Unsupported quantum gate.")

        if gate_name in ["RX", "RY", "RZ"] and theta is None:
            raise ValueError("Rotation gates require an angle.")

        self.operations.append({
            "gate": gate_name,
            "target": target,
            "theta": theta
        })

    def h(self, target):
        self.add_gate("H", target)

    def x(self, target):
        self.add_gate("X", target)

    def y(self, target):
        self.add_gate("Y", target)

    def z(self, target):
        self.add_gate("Z", target)

    def s(self, target):
        self.add_gate("S", target)

    def t(self, target):
        self.add_gate("T", target)

    def rx(self, target, theta):
        self.add_gate("RX", target, theta)

    def ry(self, target, theta):
        self.add_gate("RY", target, theta)

    def rz(self, target, theta):
        self.add_gate("RZ", target, theta)

    def cnot(self, control, target):

        if not 0 <= control < self.num_qubits:
            raise ValueError("Invalid control qubit.")

        if not 0 <= target < self.num_qubits:
            raise ValueError("Invalid target qubit.")

        if control == target:
            raise ValueError("Control and target must differ.")

        self.operations.append({
            "gate": "CNOT",
            "control": control,
            "target": target
        })

    def run(self, shots=1000, seed=None):

        simulator = QuantumSimulator(self.num_qubits)

        gate_map = {
            "X": X,
            "Y": Y,
            "Z": Z,
            "H": H,
            "S": S,
            "T": T
        }

        for operation in self.operations:

            name = operation["gate"]
            target = operation["target"]

            if name == "CNOT":

                simulator.apply_cnot(
                    operation["control"],
                    target
                )

            elif name in gate_map:

                simulator.apply_gate(
                    gate_map[name],
                    target
                )

            elif name == "RX":

                simulator.apply_gate(
                    RX(operation["theta"]),
                    target
                )

            elif name == "RY":

                simulator.apply_gate(
                    RY(operation["theta"]),
                    target
                )

            elif name == "RZ":

                simulator.apply_gate(
                    RZ(operation["theta"]),
                    target
                )

        return {
            "num_qubits": self.num_qubits,
            "operations": self.operations,
            "probabilities": simulator.probabilities().tolist(),
            "measurements": simulator.measure(shots, seed),
            "statevector": [
                [float(a.real), float(a.imag)]
                for a in simulator.state
            ]
        }
