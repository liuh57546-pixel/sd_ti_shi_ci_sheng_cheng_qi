#[tauri::command]
pub fn write_export_file(path: String, content: String) -> Result<(), String> {
    std::fs::write(path, content).map_err(|err| err.to_string())
}
