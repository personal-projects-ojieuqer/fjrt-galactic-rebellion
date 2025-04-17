export function setupKeyboardControls(playerShip) {
    window.addEventListener('keydown', (e) => {
        playerShip.setKey(e.key.toLowerCase(), true);
    });

    window.addEventListener('keyup', (e) => {
        playerShip.setKey(e.key.toLowerCase(), false);
    });
}
