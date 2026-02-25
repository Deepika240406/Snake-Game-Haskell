
{-# LANGUAGE OverloadedStrings #-}

import Network.WebSockets (Connection, sendTextData, receiveData, acceptRequest, runServer, defaultConnectionOptions)
import Control.Concurrent (forkIO, threadDelay)
import Control.Monad (forever)
import System.Random (randomRIO)
import Data.Aeson (encode, decode)
import qualified Data.ByteString.Lazy.Char8 as B

type Position = (Int, Int)
type Direction = (Int, Int)
type Snake = [Position]

data GameState = GameState {
    snake    :: Snake,
    aiSnake  :: Snake,
    food     :: Position,
    portalA  :: Position,
    portalB  :: Position,
    reverseMode :: Bool,
    gravityMode :: Bool
} deriving Show

-- Generate Random Positions
randomPosition :: IO Position
randomPosition = do
    x <- randomRIO (0, 19)
    y <- randomRIO (0, 19)
    return (x, y)

-- AI Snake Movement towards Food
aiMove :: Position -> Position -> Position
aiMove (sx, sy) (fx, fy)
    | sx < fx   = (sx + 1, sy)
    | sx > fx   = (sx - 1, sy)
    | sy < fy   = (sx, sy + 1)
    | sy > fy   = (sx, sy - 1)
    | otherwise = (sx, sy)

-- Apply Gravity Effect
applyGravity :: Bool -> Position -> Position
applyGravity True (x, y) = (x, y + 1) -- Gravity pulls down
applyGravity False pos = pos

-- Reverse Controls
reverseControls :: Bool -> Direction -> Direction
reverseControls True (dx, dy) = (-dx, -dy)
reverseControls False dir = dir

-- Main Game Loop
gameLoop :: Connection -> IO ()
gameLoop conn = do
    foodPos <- randomPosition
    portal1 <- randomPosition
    portal2 <- randomPosition
    let initialState = GameState [(10, 10)] [(5, 5)] foodPos portal1 portal2 False True
    gameLoopHelper conn initialState

gameLoopHelper :: Connection -> GameState -> IO ()
gameLoopHelper conn state = do
    threadDelay 300000 -- Game tick
    let newAISnake = aiMove (head (aiSnake state)) (food state)
    let newSnake = applyGravity (gravityMode state) (head (snake state))
    let newState = state { snake = [newSnake], aiSnake = [newAISnake] }

    -- Send updated game state to frontend
    sendTextData conn (B.pack (show newState))

    gameLoopHelper conn newState

-- Start WebSocket Server
main :: IO ()
main = runServer "127.0.0.1" 9160 $ \pending -> do
    conn <- acceptRequest pending
    putStrLn "Player connected!"
    gameLoop conn
