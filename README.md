# Strange Science Ultimate Flipper Game

Welcome to the **Strange Science Ultimate Flipper Game** management system! This project provides modern, microservice-based infrastructure to modernize a retro mechanical pinball cabinet.

## 📌 Architecture Overview

The system consists of three main dockerized components running locally on an Ubuntu server:
1.  **Frontend**: A React/Vite web application offering a neon/retro UI for character creation, match setup, and statistics tracking. Served via NGINX.
2.  **Backend**: A Java Quarkus REST API (managed with Hibernate Panache) orchestrating the logical state machine of the game.
3.  **Database**: A PostgreSQL database keeping track of players, match history, and individual ball scores.

**Hardware Integration**:
The actual physical pinball machine is bridged via a Raspberry Pi equipped with a camera tracking system. The Pi behaves as an autonomous client, calling the Backend API to report game events (number of players recognized, ball launches, and 7-segment display scores).

## 🚀 Deployment

The system is deployed on a local Ubuntu server using Docker Compose. A CI/CD Github Actions pipeline automatically builds the `frontend` and `backend` images and pushes them to the GitHub Container Registry (`ghcr.io`).


## 📂 Project Structure

- `/backend/`: Java Quarkus REST API. See [Backend README](./backend/README.md) for detailed API Documentation.
- `/frontend/`: React/Vite application. See [Frontend README](./frontend/README.md).
- `/deploy/`: Infrastructure configurations (Docker Compose and bash scripts) used on the production server.
