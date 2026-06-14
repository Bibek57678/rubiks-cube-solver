from flask import Flask, request, jsonify, render_template
from flask_cors import CORS
from solver import solve, validate

app = Flask(__name__)
CORS(app)

@app.route('/')
def home():
    return render_template('index.html')

@app.route('/solve', methods=['POST'])
def solve_cube():
    data = request.json

    # Check if data exists
    if not data or 'cube' not in data:
        return jsonify({'error': 'No cube state received.'}), 400

    cube_string = data.get('cube', '')

    # Validate
    is_valid, message = validate(cube_string)
    if not is_valid:
        return jsonify({'error': message}), 400

    # Solve
    moves = solve(cube_string)

    # Check if solver returned an error
    if moves.startswith('Error'):
        return jsonify({'error': 'This cube state is not solvable. Please check your input.'}), 400

    return jsonify({'moves': moves})

if __name__ == '__main__':
    app.run(debug=True)