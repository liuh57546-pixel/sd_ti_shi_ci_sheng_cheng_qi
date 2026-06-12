mod commands;
mod db;
mod providers;
mod security;

use commands::{export, file, llm, storage};

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    tauri::Builder::default()
        .plugin(tauri_plugin_opener::init())
        .invoke_handler(tauri::generate_handler![
            llm::generate_openai_compatible,
            llm::test_openai_compatible,
            storage::save_setting,
            storage::load_setting,
            file::read_text_file,
            export::write_export_file
        ])
        .run(tauri::generate_context!())
        .expect("error while running tauri application");
}

fn main() {
    run();
}
