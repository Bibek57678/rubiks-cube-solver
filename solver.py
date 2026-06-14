import kociemba

SOLVED_STATE = 'UUUUUUUUURRRRRRRRRFFFFFFFFFDDDDDDDDDLLLLLLLLLBBBBBBBBB'

def solve(cube_string):
    try:
        if cube_string == SOLVED_STATE:
            return "ALREADY_SOLVED"
        result = kociemba.solve(cube_string)
        if result.strip() == '':
            return "ALREADY_SOLVED"
        return result.strip()
    except Exception as e:
        return f"Error: Invalid cube state. Please check your input."

def validate(cube_string):
    if len(cube_string) != 54:
        return False, f"Cube must have exactly 54 colors. You entered {len(cube_string)}."
    for color in "URFDLB":
        count = cube_string.count(color)
        if count != 9:
            face_names = {
                'U': 'White', 'R': 'Red', 'F': 'Green',
                'D': 'Yellow', 'L': 'Orange', 'B': 'Blue'
            }
            return False, f"{face_names[color]} appears {count} times — must be exactly 9."
    centers = {
        0*9+4: 'U', 1*9+4: 'R', 2*9+4: 'F',
        3*9+4: 'D', 4*9+4: 'L', 5*9+4: 'B'
    }
    for pos, expected in centers.items():
        if cube_string[pos] != expected:
            face_names = {
                'U': 'White', 'R': 'Red', 'F': 'Green',
                'D': 'Yellow', 'L': 'Orange', 'B': 'Blue'
            }
            return False, f"Center piece of {face_names[expected]} face must be {face_names[expected]}."
    return True, "Valid"