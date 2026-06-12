use crate::db::sqlite;

#[tauri::command]
pub fn save_setting(key: String, value: String) -> Result<(), String> {
    sqlite::save_setting(&key, &value).map_err(|err| err.to_string())
}

#[tauri::command]
pub fn load_setting(key: String) -> Result<Option<String>, String> {
    sqlite::load_setting(&key).map_err(|err| err.to_string())
}
