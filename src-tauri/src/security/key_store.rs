use base64::{engine::general_purpose, Engine as _};
use sha2::{Digest, Sha256};

fn derive_mask() -> Vec<u8> {
    let machine_hint = std::env::var("COMPUTERNAME").unwrap_or_else(|_| "local-machine".to_string());
    Sha256::digest(machine_hint.as_bytes()).to_vec()
}

pub fn encrypt_for_local_storage(value: &str) -> String {
    let mask = derive_mask();
    let bytes: Vec<u8> = value
        .as_bytes()
        .iter()
        .enumerate()
        .map(|(index, byte)| byte ^ mask[index % mask.len()])
        .collect();
    general_purpose::STANDARD.encode(bytes)
}

pub fn decrypt_from_local_storage(value: &str) -> Result<String, String> {
    let mask = derive_mask();
    let bytes = general_purpose::STANDARD.decode(value).map_err(|err| err.to_string())?;
    let plain: Vec<u8> = bytes
        .iter()
        .enumerate()
        .map(|(index, byte)| byte ^ mask[index % mask.len()])
        .collect();
    String::from_utf8(plain).map_err(|err| err.to_string())
}
