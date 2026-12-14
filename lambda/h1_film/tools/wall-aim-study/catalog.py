"""Read small replay/map bindings and player identities using the API's cohort policy."""

import argparse
import json
import os
from pathlib import Path
import subprocess

import psycopg
from psycopg.rows import dict_row

from halospawns_api.repositories.participant_visibility import non_hostman_participant_sql
from halospawns_api.repositories.stats_policy import eligibility_sql
from halospawns_api.schemas.stats import StatsFilters


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("output", type=Path)
    parser.add_argument("--category", default="2v2", choices=["1v1", "2v2", "3v3", "4v4", "8-player-ffa"])
    args = parser.parse_args()
    filters = StatsFilters(source_kind="h1film", game_type="slayer", category=args.category)
    query = f"""
        select g.id::text game_id, r.id::text replay_id, r.sha256 film_sha256, r.size_bytes,
          i.evidence->>'match_id' match_id, c.identity#>>'{{map_binding,scenario}}' map,
          c.identity#>>'{{map_binding,raw_source,sha256}}' map_sha256,
          (c.identity#>>'{{map_binding,raw_source,size_bytes}}')::bigint map_bytes,
          a.metadata#>>'{{h1film,engine_profile}}' profile,
          a.metadata#>>'{{h1film,match_replay,tracks,0,source_film_sha256}}' host_sha256,
          (c.identity#>>'{{film,source_tick_count}}')::int ticks,
          (c.identity#>>'{{film,tick_rate}}')::int hz,
          (c.identity#>>'{{film,hash_sample_count}}')::int hashes,
          (select jsonb_object_agg(p.slot_index, jsonb_build_object(
             'name',p.in_game_name,'team',p.team_index,'player_id',p.stats_player_id,
             'linked',p.player_id is not null,'display',coalesce(profile.display_name,p.in_game_name)))
           from public.stats_participants p left join public.players profile on profile.id=p.player_id
           where p.game_id=g.id and {non_hostman_participant_sql("p")}) players
        from public.games g
        join public.replay_files r on r.game_id=g.id and r.file_role='processed'
        join public.replay_viewer_artifacts a on a.id=r.current_viewer_artifact_id
        join public.h1film_conversions c on c.upload_id=r.upload_id
        left join public.h1film_intakes i on i.upload_id=r.upload_id
        where {eligibility_sql(filters, alias="g")}
        order by g.id
    """
    dsn = os.getenv("WALL_AIM_DEV_DSN") or subprocess.check_output([
        "aws", "ssm", "get-parameter", "--profile", "halospawns-dev", "--region", "us-east-1",
        "--name", "/halospawns/dev/app-api/supabase/database-url", "--with-decryption",
        "--query", "Parameter.Value", "--output", "text",
    ], text=True).strip()
    with psycopg.connect(dsn, row_factory=dict_row) as db:
        db.execute("set transaction isolation level repeatable read, read only")
        db.execute("set local statement_timeout='120s'")
        games = db.execute(query).fetchall()
    args.output.parent.mkdir(parents=True, exist_ok=True)
    args.output.write_text(json.dumps({"category": args.category, "games": games}), encoding="utf-8")
    print(f"Read {len(games)} selected game bindings")


if __name__ == "__main__":
    main()
