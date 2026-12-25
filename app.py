from flask import Flask, render_template, request, jsonify
import time
import random

app = Flask(__name__)


@app.route("/")
def home():
    return render_template("index.html")


# =========================
# SORTING ALGORITHMS
# =========================

def sort_array(data, algorithm):

    arr = data.copy()
    steps = []
    comparisons = 0
    swaps = 0

    def save(active, action):
        steps.append({
            "array": arr.copy(),
            "active": active,
            "action": action
        })

    start = time.perf_counter()

    if algorithm == "bubble":

        for i in range(len(arr)):

            for j in range(len(arr) - i - 1):

                comparisons += 1

                save([j, j + 1], "Comparing elements")

                if arr[j] > arr[j + 1]:

                    arr[j], arr[j + 1] = arr[j + 1], arr[j]
                    swaps += 1

                    save([j, j + 1], "Swapping elements")

    elif algorithm == "selection":

        for i in range(len(arr)):

            minimum = i

            for j in range(i + 1, len(arr)):

                comparisons += 1

                save([minimum, j], "Finding minimum")

                if arr[j] < arr[minimum]:
                    minimum = j

            if minimum != i:

                arr[i], arr[minimum] = arr[minimum], arr[i]
                swaps += 1

                save([i, minimum], "Swapping elements")

    elif algorithm == "insertion":

        for i in range(1, len(arr)):

            key = arr[i]
            j = i - 1

            while j >= 0:

                comparisons += 1

                save([j, j + 1], "Comparing elements")

                if arr[j] > key:

                    arr[j + 1] = arr[j]
                    swaps += 1

                    save([j, j + 1], "Moving element")
                    j -= 1

                else:
                    break

            arr[j + 1] = key

    elif algorithm == "merge":

        def merge_sort(left, right):

            nonlocal comparisons, swaps

            if left >= right:
                return

            mid = (left + right) // 2

            merge_sort(left, mid)
            merge_sort(mid + 1, right)

            a = arr[left:mid + 1]
            b = arr[mid + 1:right + 1]

            i = j = 0
            k = left

            while i < len(a) and j < len(b):

                comparisons += 1

                if a[i] <= b[j]:
                    arr[k] = a[i]
                    i += 1
                else:
                    arr[k] = b[j]
                    j += 1

                swaps += 1
                save([k], "Merging elements")
                k += 1

            while i < len(a):
                arr[k] = a[i]
                i += 1
                k += 1
                swaps += 1
                save([k - 1], "Merging")

            while j < len(b):
                arr[k] = b[j]
                j += 1
                k += 1
                swaps += 1
                save([k - 1], "Merging")

        merge_sort(0, len(arr) - 1)

    elif algorithm == "quick":

        def quick_sort(low, high):

            nonlocal comparisons, swaps

            if low < high:

                pivot = arr[high]
                i = low - 1

                for j in range(low, high):

                    comparisons += 1
                    save([j, high], "Comparing with pivot")

                    if arr[j] <= pivot:

                        i += 1

                        if i != j:
                            arr[i], arr[j] = arr[j], arr[i]
                            swaps += 1
                            save([i, j], "Swapping elements")

                if i + 1 != high:
                    arr[i + 1], arr[high] = arr[high], arr[i + 1]
                    swaps += 1
                    save([i + 1, high], "Placing pivot")

                p = i + 1

                quick_sort(low, p - 1)
                quick_sort(p + 1, high)

        quick_sort(0, len(arr) - 1)

    else:
        raise ValueError("Invalid sorting algorithm")

    elapsed = (time.perf_counter() - start) * 1000

    save([], "Sorting completed")

    return {
        "sorted": arr,
        "steps": steps,
        "comparisons": comparisons,
        "swaps": swaps,
        "execution_time": round(elapsed, 4)
    }


@app.route("/api/sort", methods=["POST"])
def sorting_api():

    data = request.get_json(silent=True) or {}

    array = data.get("data")
    algorithm = data.get("algorithm")

    if not isinstance(array, list) or not 1 <= len(array) <= 50:
        return jsonify({"error": "Enter between 1 and 50 numbers."}), 400

    if any(
        isinstance(x, bool) or not isinstance(x, (int, float))
        for x in array
    ):
        return jsonify({"error": "Invalid numbers."}), 400

    try:
        return jsonify(sort_array(array, algorithm))

    except ValueError as e:
        return jsonify({"error": str(e)}), 400


# =========================
# SEARCHING ALGORITHMS
# =========================

@app.route("/api/search", methods=["POST"])
def searching_api():

    data = request.get_json(silent=True) or {}

    array = data.get("data")
    target = data.get("target")
    algorithm = data.get("algorithm")

    if not isinstance(array, list) or not 1 <= len(array) <= 50:
        return jsonify({"error": "Invalid array."}), 400

    if any(
        isinstance(x, bool) or not isinstance(x, (int, float))
        for x in array
    ):
        return jsonify({"error": "Invalid array values."}), 400

    if isinstance(target, bool) or not isinstance(target, (int, float)):
        return jsonify({"error": "Invalid target."}), 400

    comparisons = 0
    steps = []
    found = -1

    if algorithm == "linear":

        for i, value in enumerate(array):

            comparisons += 1

            steps.append({
                "array": array.copy(),
                "active": [i],
                "action": f"Checking index {i}"
            })

            if value == target:
                found = i
                break

    elif algorithm == "binary":

        arr = sorted(array)

        low = 0
        high = len(arr) - 1

        while low <= high:

            mid = (low + high) // 2
            comparisons += 1

            steps.append({
                "array": arr.copy(),
                "active": [mid],
                "action": f"Checking middle element {arr[mid]}"
            })

            if arr[mid] == target:
                found = mid
                break

            elif arr[mid] < target:
                low = mid + 1

            else:
                high = mid - 1

        array = arr

    else:
        return jsonify({"error": "Invalid search algorithm."}), 400

    return jsonify({
        "found": found != -1,
        "index": found,
        "comparisons": comparisons,
        "steps": steps
    })


# =========================
# RANDOM ARRAY
# =========================

@app.route("/api/random")
def random_array():

    return jsonify({
        "data": [random.randint(1, 100) for _ in range(8)]
    })


if __name__ == "__main__":
    app.run(debug=True)