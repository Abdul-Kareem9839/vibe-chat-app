# Stage 1: Build the Vite React application
FROM node:20-alpine AS build-stage
WORKDIR /app/frontend
COPY frontend/package*.json ./
RUN npm install
COPY frontend/ ./
RUN npm run build

# Stage 2: Construct final production execution container
FROM python:3.11-slim
WORKDIR /app
COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt

# Copy Python application logic and compiled frontend assets
COPY backend/main.py ./backend/
COPY --from=build-stage /app/frontend/dist ./dist

EXPOSE 8080
ENV PORT=8080

# Execute server targeting port 8080 bound globally
CMD ["uvicorn", "backend.main:app", "--host", "0.0.0.0", "--port", "8080"]