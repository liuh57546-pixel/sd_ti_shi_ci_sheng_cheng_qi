use serde::{Deserialize, Serialize};

#[derive(Debug, Deserialize)]
pub struct ChatMessage {
    pub role: String,
    pub content: String,
}

#[derive(Debug, Deserialize)]
pub struct OpenAICompatibleRequest {
    pub base_url: String,
    pub api_key: String,
    pub model: String,
    pub messages: Vec<ChatMessage>,
}

#[derive(Debug, Serialize)]
pub struct LlmTextResponse {
    pub content: String,
}

#[tauri::command]
pub async fn generate_openai_compatible(request: OpenAICompatibleRequest) -> Result<LlmTextResponse, String> {
    let url = format!("{}/chat/completions", request.base_url.trim_end_matches('/'));
    let client = reqwest::Client::new();
    let response = client
        .post(url)
        .bearer_auth(request.api_key)
        .json(&serde_json::json!({
            "model": request.model,
            "messages": request.messages,
            "temperature": 0.7,
            "response_format": { "type": "json_object" }
        }))
        .send()
        .await
        .map_err(|err| err.to_string())?;

    let status = response.status();
    let value: serde_json::Value = response.json().await.map_err(|err| err.to_string())?;
    if !status.is_success() {
        return Err(value["error"]["message"].as_str().unwrap_or("LLM request failed").to_string());
    }
    let content = value["choices"][0]["message"]["content"]
        .as_str()
        .unwrap_or("")
        .to_string();
    Ok(LlmTextResponse { content })
}

#[tauri::command]
pub async fn test_openai_compatible(request: OpenAICompatibleRequest) -> Result<String, String> {
    let response = generate_openai_compatible(OpenAICompatibleRequest {
        messages: vec![ChatMessage {
            role: "user".to_string(),
            content: "Reply with OK.".to_string(),
        }],
        ..request
    })
    .await?;
    Ok(if response.content.trim().is_empty() {
        "连接成功".to_string()
    } else {
        "连接成功".to_string()
    })
}
