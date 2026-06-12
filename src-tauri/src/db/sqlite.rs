use rusqlite::{params, Connection, Result};
use std::path::PathBuf;

fn db_path() -> PathBuf {
    let base = dirs::data_local_dir().unwrap_or_else(|| std::env::current_dir().unwrap());
    let app_dir = base.join("ai-short-drama-prompt-factory");
    let _ = std::fs::create_dir_all(&app_dir);
    app_dir.join("app.sqlite")
}

fn connect() -> Result<Connection> {
    let conn = Connection::open(db_path())?;
    super::migrations::run(&conn)?;
    Ok(conn)
}

pub fn save_setting(key: &str, value: &str) -> Result<()> {
    let conn = connect()?;
    conn.execute(
        "insert into settings(key, value, updated_at) values (?1, ?2, datetime('now'))
         on conflict(key) do update set value = excluded.value, updated_at = excluded.updated_at",
        params![key, value],
    )?;
    Ok(())
}

pub fn load_setting(key: &str) -> Result<Option<String>> {
    let conn = connect()?;
    let mut stmt = conn.prepare("select value from settings where key = ?1")?;
    let mut rows = stmt.query(params![key])?;
    if let Some(row) = rows.next()? {
        Ok(Some(row.get(0)?))
    } else {
        Ok(None)
    }
}
