const express = require("express");
const http = require("http");
const { Server } = require("socket.io");

const app = express();
const server = http.createServer(app);
const io = new Server(server);

app.use(express.static("public"));

let players = {};
const QUOTES = [
  "Quote1", "Quote2", "Quote3",
  "Quote4", "Quote5", "Quote6",
  "Quote7", "Quote8", "Quote9"
];

// Helper to generate a 3x3 board
function generateBoard() {
  let shuffled = QUOTES.slice().sort(() => 0.5 - Math.random());
  return [
    [shuffled[0], shuffled[1], shuffled[2]],
    [shuffled[3], shuffled[4], shuffled[5]],
    [shuffled[6], shuffled[7], shuffled[8]]
  ];
}

// Check if a board has a win
function checkWin(boardMarks) {
  // boardMarks is 3x3 boolean array
  // Check rows
  for (let row of boardMarks) if (row.every(Boolean)) return true;
  // Check columns
  for (let c = 0; c < 3; c++) if (boardMarks[0][c] && boardMarks[1][c] && boardMarks[2][c]) return true;
  // Check diagonals
  if (boardMarks[0][0] && boardMarks[1][1] && boardMarks[2][2]) return true;
  if (boardMarks[0][2] && boardMarks[1][1] && boardMarks[2][0]) return true;
  return false;
}

io.on("connection", (socket) => {
  console.log("User connected:", socket.id);

  socket.on("joinGame", (name) => {
    players[socket.id] = {
      name,
      board: generateBoard(),
      marks: [
        [false, false, false],
        [false, false, false],
        [false, false, false]
      ]
    };
    socket.emit("yourBoard", players[socket.id].board);
    io.emit("updatePlayers", Object.values(players).map(p => ({name: p.name})));
  });

  socket.on("markQuote", ({row, col}) => {
    if (!players[socket.id]) return;
    players[socket.id].marks[row][col] = true;

    if (checkWin(players[socket.id].marks)) {
      io.emit("announceWinner", players[socket.id].name);
    } else {
      io.emit("updatePlayers", Object.values(players).map(p => ({name: p.name})));
    }
  });

  socket.on("disconnect", () => {
    delete players[socket.id];
    io.emit("updatePlayers", Object.values(players).map(p => ({name: p.name})));
  });
});

const PORT = process.env.PORT || 3000; // Railway sets process.env.PORT
server.listen(PORT, () => console.log(`Server running on port ${PORT}`));
