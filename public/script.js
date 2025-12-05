const socket = io();
let myBoard = [];

document.getElementById("join").onclick = () => {
    const name = document.getElementById("name").value;
    socket.emit("joinGame", name);
};

// Receive your board
socket.on("yourBoard", (board) => {
    myBoard = board;
    renderBoard();
});

function renderBoard() {
    const boardDiv = document.getElementById("board");
    boardDiv.innerHTML = "";
    myBoard.forEach((row, r) => {
        const rowDiv = document.createElement("div");
        row.forEach((quote, c) => {
            const btn = document.createElement("button");
            btn.textContent = quote;
            btn.onclick = () => {
                socket.emit("markQuote", {row: r, col: c});
                btn.disabled = true;
            };
            rowDiv.appendChild(btn);
        });
        boardDiv.appendChild(rowDiv);
    });
}

// Update players list
socket.on("updatePlayers", (players) => {
    document.getElementById("players").innerHTML =
        players.map(p => p.name).join("<br>");
});

// Announce winner
socket.on("announceWinner", (name) => {
    document.getElementById("winner").textContent = `${name} WINS!`;
});
