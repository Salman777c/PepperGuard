# PepperGuard 🌱
### AI-Based Black Pepper Leaf Disease Detection and Risk Assessment System

PepperGuard is an AI-powered mobile application designed to identify diseases in black pepper leaves using image processing and deep learning. It also evaluates disease risk using weather information and fuzzy logic.

## Features

- User registration and login with JWT authentication.
- Black pepper leaf image upload.
- Two-stage CNN-based disease detection.
- Disease classification and confidence score.
- Weather information using Open-Meteo.
- Fuzzy logic-based disease risk assessment.
- Prediction history.
- User profile management.
- Farming-related calculators and information.

## Technologies Used

### Mobile Application
- React Native
- Expo
- JavaScript
- React Navigation

### Backend
- Python
- Flask
- TensorFlow / Keras
- NumPy
- Scikit-Fuzzy
- MySQL
- JWT Authentication

### APIs and Database
- MySQL
- Open-Meteo Weather API
- Flask REST API

## AI Models

PepperGuard uses two CNN models:

1. Stage 1 – Pepper Leaf Detection
2. Stage 2 – Disease Classification

The second model identifies:
- Foot Rot
- Healthy
- Pollution Disease
- Slow Decline

## Project Structure

```text
PepperG/
│
├── Backend/
│   ├── model/
│   ├── static/
│   ├── templates/
│   ├── app.py
│   ├── database.py
│   ├── fuzzy_logic.py
│   ├── weather_service.py
│   ├── requirements.txt
│   └── .env.example
│
├── Mobile/
│   ├── assets/
│   ├── src/
│   ├── App.js
│   ├── app.json
│   ├── index.js
│   └── package.json
│
├── .gitignore
└── README.md
```

## Installation and Setup

### 1. Clone the Repository

```bash
git clone YOUR_GITHUB_REPOSITORY_URL
cd PepperG
```

### 2. Backend Setup

```bash
cd Backend
python -m venv venv
```

Activate the virtual environment on Windows:

```powershell
.\venv\Scripts\Activate.ps1
```

Install dependencies:

```bash
pip install -r requirements.txt
```

### 3. Environment Configuration

Create a `.env` file inside the Backend folder using `.env.example` as a reference.

Configure your MySQL database credentials and JWT secret.

Create the required MySQL database and tables before starting the backend.

### 4. Start the Backend

```bash
python app.py
```

The Flask backend runs at:

`http://127.0.0.1:5000`

### 5. Mobile Application Setup

Open a new terminal:

```bash
cd Mobile
npm install
```

Start the Expo application:

```bash
npx expo start --web
```

For local mobile-device testing, configure the API base URL in `src/api.js` to use your computer's accessible network IP address.

## Security

- Environment variables are stored separately in `.env`.
- JWT authentication protects user-specific operations.
- Passwords are hashed before database storage.
- Sensitive configuration files are excluded from version control.

## Project Purpose

PepperGuard aims to support black pepper farmers by providing an accessible way to identify leaf diseases and understand potential disease risks using artificial intelligence and environmental information.