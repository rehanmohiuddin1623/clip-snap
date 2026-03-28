# Clip-Snap Backend

Image style conversion API using `kie.ai`.

## Setup

1.  **Install dependencies**:
    ```bash
    npm install
    ```

2.  **Environment Variables**:
    Create a `.env` file in the root directory:
    ```env
    KIE_AI_API_KEY=your_api_key
    PORT=3000
    ```

3.  **Build and Run**:
    ```bash
    npm run build
    npm start
    ```
    For development (auto-reload):
    ```bash
    npm run dev
    ```

## API Endpoints

### 1. POST `/api/convert`

Converts an uploaded image to one or more specified styles. This is an asynchronous operation that returns task IDs for polling.

- **Request Type**: `multipart/form-data`
- **Fields**:
  - `image`: The image file to convert (PNG/JPG).
  - `styles`: A JSON array of styles, e.g., `["Cartoon", "Anime"]`.
  - `prompt`: (Optional) Base prompt to guide the transformation.

- **Response Format**:
  ```json
  {
    "success": true,
    "original_url": "https://tempfile.redpandaai.co/...",
    "tasks_requested": 2,
    "tasks": [
      { "style": "Cartoon", "task_id": "task_qwen_1765..." },
      { "style": "Anime", "task_id": "task_qwen_1765..." }
    ]
  }
  ```

### 2. POST `/api/status`

Polls the status of up to 10 task IDs.

- **Request Type**: `application/json`
- **Body**:
  ```json
  {
    "task_ids": ["task_qwen_1765...", "task_qwen_1765..."]
  }
  ```

- **Response Format**:
  ```json
  {
    "success": true,
    "results": [
      {
        "task_id": "task_qwen_1765...",
        "success": true,
        "state": "success",
        "result_img_url": "https://tempfile.aiquickdraw.com/...",
        "created_at": "2026-03-24T15:04:00.795Z"
      },
      {
        "task_id": "task_qwen_1765...",
        "success": false,
        "state": "generating",
        "result_img_url": null,
        "created_at": "2026-03-24T15:04:00.800Z"
      }
    ]
  }
  ```

*(State can be: `waiting`, `generating`, `success`, `fail`, `error`.)*


## Supported Styles
- `Cartoon`
- `Flat illustration`
- `Anime`
- `Pixel art`
- `Sketch`

## Testing

A test script is included:
```bash
npx tsx test-api.ts
```
*(Ensure you have `test-image.jpg` in the root folder before running)*
