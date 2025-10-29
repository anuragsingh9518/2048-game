// client/src/App.tsx
import  { useState, useEffect, useRef } from 'react';
import { v4 as uuidv4 } from 'uuid'; // For myID when not connected to server
import GameContainer from './components/GameContainer';
import Timer from './components/Timer';
import { use2048Game } from './hooks/use2048Game'; // Placeholder game logic
import './App.css'; // Main app styles

// Define the shapes of server messages
interface ScoreUpdateMessage {
    type: 'scoreUpdate';
    scores: { [key: string]: number };
}

interface GameStartMessage {
    type: 'gameStart';
    roomID: string;
    opponentID: string;
    myID: string;
    // initialGrid?: number[][]; // If server sends initial state
}

interface GameOverMessage {
    type: 'gameOver';
    winner?: string; // winner ID, or undefined for a tie
    finalScores: { [key: string]: number };
}

interface ClientMessage {
    type: 'updateScore' | 'win';
    roomID: string;
    score?: number;
    // grid?: number[][]; // If server validates/mirrors board state
}

type ServerMessage = ScoreUpdateMessage | GameStartMessage | GameOverMessage | { type: 'waiting'; myID: string };

const WS_URL = 'ws://localhost:8080';
const GAME_DURATION_SECONDS = 60; // 1 minute

function App() {
    const ws = useRef<WebSocket | null>(null);
    const [gameStatus, setGameStatus] = useState<string>('Connecting to server...');
    const [myID, setMyID] = useState<string>(uuidv4()); // Start with a local ID
    const [opponentID, setOpponentID] = useState<string>('');
    const [roomID, setRoomID] = useState<string>('');
    
    const [timeLeft, setTimeLeft] = useState<number>(GAME_DURATION_SECONDS);
    const [gameActive, setGameActive] = useState<boolean>(false);
    const timerIntervalRef = useRef< number | null>(null);

    // My game state (using placeholder hook)
    const { grid: myGrid, tiles: myTiles, score: myScore, move: myMove, setScore: setMyGameScore } = use2048Game();
    // Opponent's game state (grid & tiles will be updated by server, score managed here)
    const [opponentGrid, setOpponentGrid] = useState<number[][]>(Array(4).fill(0).map(() => Array(4).fill(0)));
    const [opponentTiles, setOpponentTiles] = useState<any[]>([]); // Tiles for opponent, derived from opponentGrid
    const [opponentActualScore, setOpponentActualScore] = useState<number>(0);

    // --- WebSocket Connection and Message Handling ---
    useEffect(() => {
        ws.current = new WebSocket(WS_URL);
        const client = ws.current;

        client.onopen = () => {
            console.log('Connected to server');
            setGameStatus('Searching for a match...');
            // When connecting, send an initial ID if not already assigned by server
            if (!myID) client.send(JSON.stringify({ type: 'hello', clientID: myID }));
        };

        client.onmessage = (event) => {
            const data: ServerMessage = JSON.parse(event.data);

            switch (data.type) {
                case 'waiting':
                    setMyID(data.myID); // Server confirms our ID
                    setGameStatus('Waiting for an opponent...');
                    break;
                case 'gameStart':
                    console.log('Game is starting!', data);
                    setMyID(data.myID); // Server's assigned ID
                    setOpponentID(data.opponentID);
                    setRoomID(data.roomID);
                    setGameStatus(`Game on! Player vs ${data.opponentID.substring(0, 8)}...`);
                    
                    // Reset scores and grids for a new game
                    setMyGameScore(0);
                    setOpponentActualScore(0);
                    // If server sends initial grid: setMyGrid(data.initialGrid);
                    
                    setGameActive(true);
                    setTimeLeft(GAME_DURATION_SECONDS);
                    
                    // Start client-side timer
                    if (timerIntervalRef.current) clearInterval(timerIntervalRef.current);
                    timerIntervalRef.current = setInterval(() => {
                        setTimeLeft(prevTime => {
                            if (prevTime <= 1) {
                                clearInterval(timerIntervalRef.current!);
                                setGameActive(false); // Game ends on time
                                return 0;
                            }
                            return prevTime - 1;
                        });
                    }, 1000);
                    break;
                case 'scoreUpdate':
                    if (data.scores[myID] !== undefined) {
                        setMyGameScore(data.scores[myID]);
                    }
                    if (data.scores[opponentID] !== undefined) {
                        setOpponentActualScore(data.scores[opponentID]);
                    }
                    // If you want to show opponent's board, server would need to send `opponentGrid` here too
                    // setOpponentGrid(data.opponentGrid);
                    // setOpponentTiles(getTilesFromGrid(data.opponentGrid)); // assuming getTilesFromGrid exists
                    break;
                case 'gameOver':
                    clearInterval(timerIntervalRef.current!);
                    setGameActive(false);
                    let finalMessage = '';
                    if (data.winner === myID) {
                        finalMessage = `🏆 You Win! 🏆 Final Scores: You - ${data.finalScores[myID]}, Opponent - ${data.finalScores[opponentID]}`;
                    } else if (data.winner === opponentID) {
                        finalMessage = `You Lose! Final Scores: You - ${data.finalScores[myID]}, Opponent - ${data.finalScores[opponentID]}`;
                    } else { // Handle tie or server-declared winner
                        finalMessage = `Game Over! It's a Tie! Final Scores: You - ${data.finalScores[myID]}, Opponent - ${data.finalScores[opponentID]}`;
                    }
                    setGameStatus(finalMessage);
                    break;
            }
        };

        client.onclose = () => {
            clearInterval(timerIntervalRef.current!);
            setGameActive(false);
            setGameStatus('Disconnected from server. Please refresh to play again.');
        };
        
        return () => {
            clearInterval(timerIntervalRef.current!);
            client.close();
        };
    }, [myID, opponentID, setMyGameScore]); // Dependencies for useEffect

    // Send my score to server whenever it changes
    useEffect(() => {
        if (ws.current?.readyState === WebSocket.OPEN && gameActive && roomID && myID) {
            const message: ClientMessage = { type: 'updateScore', roomID, score: myScore };
            ws.current.send(JSON.stringify(message));
        }
    }, [myScore, gameActive, roomID, myID]);

    // Handle my board's key presses
    const handleMyBoardKeyDown = (key: string) => {
        if (gameActive && timeLeft > 0) {
            myMove(key);
            // The score update is handled by the useEffect above
        }
    };

    return (
        <div className="App">
            <div className="game-header">
                <h1 className="main-title">2048 - Multiplayer</h1>
                <p className="subtitle">Join the numbers and get to the 2048 tile! Your square is on the left!</p>
            </div>

            <div className="game-info">
                <div className="score-panel left">
                    <span className="score-label">+16</span> {/* Placeholder for last score added */}
                    <span className="score-label">SCORE</span>
                    <span className="score-value">{myScore}</span>
                </div>
                <Timer timeLeft={timeLeft} />
                <div className="score-panel right">
                    <span className="score-label">+16</span> {/* Placeholder for last score added */}
                    <span className="score-label">SCORE</span>
                    <span className="score-value">{opponentActualScore}</span>
                </div>
            </div>

            <div className="game-boards-wrapper">
                <GameContainer
                    playerType="my"
                    score={myScore}
                    grid={myGrid}
                    tiles={myTiles}
                    onKeyDown={handleMyBoardKeyDown}
                    disabled={!gameActive || timeLeft <= 0}
                />
                <GameContainer
                    playerType="opponent"
                    score={opponentActualScore}
                    grid={opponentGrid} // This grid would be updated by the server
                    tiles={opponentTiles} // These tiles would be derived from opponentGrid
                    disabled={true} // Opponent's board is always disabled for local input
                />
            </div>
            <div className="status-message">{gameStatus}</div>
        </div>
    );
}

export default App;