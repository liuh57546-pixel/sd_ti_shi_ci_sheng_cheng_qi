use rusqlite::{Connection, Result};

pub fn run(conn: &Connection) -> Result<()> {
    conn.execute_batch(
        "
        create table if not exists settings (
            key text primary key,
            value text not null,
            updated_at text not null
        );
        create table if not exists providers (
            id text primary key,
            name text not null,
            base_url text,
            request_type text not null,
            enabled integer not null,
            created_at text not null,
            updated_at text not null
        );
        create table if not exists models (
            id text primary key,
            provider_id text not null,
            display_name text not null,
            model_id text not null,
            context_length integer,
            enabled integer not null,
            notes text,
            created_at text not null,
            updated_at text not null
        );
        create table if not exists projects (
            id text primary key,
            title text not null,
            episode text not null,
            content text not null,
            created_at text not null,
            updated_at text not null
        );
        create table if not exists generations (
            id text primary key,
            project_id text,
            provider_id text not null,
            model_id text not null,
            genre text not null,
            group_count integer not null,
            result_json text not null,
            created_at text not null
        );
        create table if not exists exports (
            id text primary key,
            generation_id text not null,
            format text not null,
            file_path text not null,
            created_at text not null
        );
        "
    )
}
