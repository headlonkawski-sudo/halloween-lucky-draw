document.addEventListener('DOMContentLoaded', () => {
    const wheel = document.getElementById('luckyWheel');
    const startButton = document.getElementById('startButton');
    const stopButton = document.getElementById('stopButton');

    const outcomes = ['-$50', '-$100', '-$150', '-$50', '-$100', '-$150'];
    // Probabilities: 1%, 1%, 48%, 1%, 1%, 48%
    const probabilities = [0.01, 0.01, 0.48, 0.01, 0.01, 0.48];
    const sectorCount = outcomes.length;
    const sectorAngle = 360 / sectorCount; // Each sector is 60 degrees for visual representation

    let currentRotation = 0; // Tracks the total rotation of the wheel in degrees
    let animationFrameId = null; // Stores the requestAnimationFrame ID for continuous spinning
    let spinning = false; // Flag to indicate if the wheel is currently spinning
    let canSpin = true; // Flag to allow only one spin per page load

    // For time-based animation
    let startTime = null;
    const rotationSpeed = 300; // degrees per second for continuous spin, adjust as needed

    // Dynamically create text elements for each sector
    outcomes.forEach((outcome, index) => {
        const textContainer = document.createElement('div');
        textContainer.classList.add('sector-text-container');
        const textSpan = document.createElement('span');
        textSpan.textContent = outcome;
        textContainer.appendChild(textSpan);
        wheel.appendChild(textContainer);
    });

    // Calculate cumulative probabilities for weighted random selection
    const cumulativeProbabilities = [];
    probabilities.reduce((acc, prob) => {
        const cumulative = acc + prob;
        cumulativeProbabilities.push(cumulative);
        return cumulative;
    }, 0);

    // Function to determine the winning sector based on probabilities
    function getWinningSectorIndex() {
        const rand = Math.random(); // Generate a random number between 0 and 1
        for (let i = 0; i < cumulativeProbabilities.length; i++) {
            if (rand < cumulativeProbabilities[i]) {
                return i; // Return the index of the winning sector
            }
        }
        return cumulativeProbabilities.length - 1; // Fallback
    }

    // Continuous spin animation using requestAnimationFrame and time-based rotation
    function spinAnimation(timestamp) {
        if (!spinning) return;

        if (!startTime) {
            startTime = timestamp;
        }
        const elapsedTime = timestamp - startTime; // milliseconds
        // Calculate current rotation based on elapsed time
        currentRotation = (elapsedTime / 1000) * rotationSpeed; // total rotation in degrees
        wheel.style.transform = `rotate(${currentRotation}deg)`;
        animationFrameId = requestAnimationFrame(spinAnimation);
    }

    // Handles the "Start" button click
    function startSpin() {
        if (!canSpin || spinning) return;

        spinning = true;
        startButton.disabled = true;
        stopButton.disabled = false;

        // Reset transition for instant spin start (important for removing previous transition)
        wheel.style.transition = 'none';
        // Ensure the wheel starts from the *last known* currentRotation without jump
        wheel.style.transform = `rotate(${currentRotation}deg)`;

        startTime = null; // Reset startTime for the new animation
        animationFrameId = requestAnimationFrame(spinAnimation);
    }

    // Handles the "Stop" button click
    function stopSpin() {
        if (!spinning) return;

        spinning = false;
        cancelAnimationFrame(animationFrameId); // Stop the continuous rotation
        stopButton.disabled = true;
        canSpin = false;

        const winningSectorIndex = getWinningSectorIndex();
        console.log("Winning Sector Index:", winningSectorIndex, "Outcome:", outcomes[winningSectorIndex]);

        // Calculate the target rotation angle to land on the winning sector
        // The pointer is at the top (0 degrees).
        // The center of sector `i` (0-indexed) is at `(i * sectorAngle + sectorAngle / 2)` degrees
        // relative to the wheel's 0-degree mark.
        const targetSectorCenterOnWheel = winningSectorIndex * sectorAngle + sectorAngle / 2;

        // We want the wheel's 0-degree mark to be at `(360 - targetSectorCenterOnWheel) % 360`
        // relative to the pointer (top of screen).
        const desiredWheel0MarkPosition = (360 - targetSectorCenterOnWheel) % 360;

        // Get the current visual position of the wheel's 0-degree mark
        const currentVisualRotationOf0Mark = currentRotation % 360;

        // Calculate the additional rotation needed to align the winning sector
        let rotationDelta = desiredWheel0MarkPosition - currentVisualRotationOf0Mark;
        
        // Ensure rotationDelta is positive (clockwise)
        if (rotationDelta < 0) {
            rotationDelta += 360;
        }

        // Add more full rotations to make the deceleration more dramatic and smooth
        const extraRotations = 10; // Increased from 5 to 10
        
        // Calculate the final total rotation
        const finalRotation = currentRotation + rotationDelta + (extraRotations * 360);
        
        // Apply the transition for a smooth slowdown
        wheel.style.transition = 'transform 4s cubic-bezier(0.25, 0.1, 0.25, 1)'; // Still using ease-out
        wheel.style.transform = `rotate(${finalRotation}deg)`;
        
        // After the transition finishes, display the result
        setTimeout(() => {
            currentRotation = finalRotation; // Sync currentRotation after transition
            alert(`Congratulations! You won!: ${outcomes[winningSectorIndex]}`);
            startButton.disabled = true;
        }, 4000); // The timeout duration should match the CSS transition duration
    }

    // Attach event listeners to the buttons
    startButton.addEventListener('click', startSpin);
    stopButton.addEventListener('click', stopSpin);
});
