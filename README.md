# Strange Science Ultimate Flipper Game

Welcome to the **Strange Science Ultimate Flipper Game** management system! This project provides modern, microservice-based infrastructure to modernize a retro mechanical pinball cabinet.

## 📌 Architecture Overview

The system consists of three main dockerized components running locally on an Ubuntu server:
1.  **Frontend (React/Vite)**: A web application featuring a retro UI and an interactive **3D-Avatar Plaza** (built with React Three Fiber) for character creation, match setup, and statistics tracking. Served via NGINX.
2.  **Backend (Java Quarkus)**: A highly reactive REST & WebSocket API orchestrating the logical state machine of the game and providing zero-latency push updates to the UI.
3.  **Database (PostgreSQL)**: Keeps track of players, seeds for the procedural 3D characters, match history, and individual ball scores.

**Hardware Integration**:
The actual physical pinball machine is bridged via a Raspberry Pi equipped with a camera tracking system. The Pi behaves as an autonomous client, calling the Backend API to report game events (number of players recognized, ball launches, and 7-segment display scores).

## 🚀 Deployment

The system is deployed on a local Ubuntu server using Docker Compose. A CI/CD Github Actions pipeline automatically builds the `frontend` and `backend` images and pushes them to the GitHub Container Registry (`ghcr.io`).

## 📂 Project Structure

- `/backend/`: Java Quarkus API & WebSocket Broadcaster. See [Backend README](./backend/README.md) for detailed API Documentation.
- `/frontend/`: React/Vite application with 3D capabilities. See [Frontend README](./frontend/README.md).
- `/deploy/`: Infrastructure configurations (Docker Compose and bash scripts) used on the production server.
- `/rasperry-cam-control/`: Scripts for the Raspberry Pi camera tracker (Work in progress).