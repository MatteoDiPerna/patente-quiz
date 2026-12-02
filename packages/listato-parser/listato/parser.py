"""Parse MIT listato TXT (Circ. 19281 format)."""

from __future__ import annotations

import re
from dataclasses import dataclass, field
from pathlib import Path

BLOCK_START = re.compile(r"^(\d{5})\)\s*(?:\[(\d+)\])?\s*$")
STATEMENT = re.compile(r"^(V|F)(\d{2})\)\s*(.+)$")


@dataclass
class Statement:
    ministry_key: str
    block_id: str
    topic_prefix: str
    kind: str
    index: str
    text: str
    correct: bool
    figure_ref: int | None


@dataclass
class QuestionBlock:
    block_id: str
    topic_prefix: str
    figure_ref: int | None
    statements: list[Statement] = field(default_factory=list)


TOPIC_NAMES: dict[str, str] = {
    "01": "Definizioni stradali e di traffico",
    "02": "Segnali di pericolo",
    "03": "Segnali di divieto",
    "04": "Segnali di obbligo",
    "05": "Segnali di precedenza",
    "06": "Segnaletica orizzontale e segni sugli ostacoli",
    "07": "Semafori e segnalazioni degli agenti del traffico",
    "08": "Segnali di indicazione",
    "09": "Segnali complementari, temporanei e di cantiere",
    "10": "Pannelli integrativi dei segnali",
    "11": "Limiti di velocità, pericolo e passaggi a livello",
    "12": "Distanza di sicurezza",
    "13": "Norme di circolazione e posizione sulla carreggiata",
    "14": "Esempi di precedenza agli incroci",
    "15": "Norme sul sorpasso",
    "16": "Fermata, sosta, arresto e partenza",
    "17": "Ingombro della carreggiata, veicolo fermo e autostrade",
    "18": "Uso delle luci, dispositivi acustici, spie e simboli",
    "19": "Cinture di sicurezza, seggiolini, casco e dispositivi",
    "20": "Patenti, documenti di circolazione e sanzioni",
    "21": "Prevenzione e comportamento in caso di incidente",
    "22": "Condizioni fisiche, alcool, droga e primo soccorso",
    "23": "Responsabilità civile, penale e assicurazione RCA",
    "24": "Consumi, ambiente e inquinamento",
    "25": "Elementi del veicolo, manutenzione e tenuta di strada",
}


def parse_listato_text(text: str) -> list[QuestionBlock]:
    blocks: list[QuestionBlock] = []
    current: QuestionBlock | None = None

    for raw_line in text.splitlines():
        line = raw_line.strip()
        if not line:
            continue

        m_block = BLOCK_START.match(line)
        if m_block:
            block_id = m_block.group(1)
            figure_ref = int(m_block.group(2)) if m_block.group(2) else None
            current = QuestionBlock(
                block_id=block_id,
                topic_prefix=block_id[:2],
                figure_ref=figure_ref,
            )
            blocks.append(current)
            continue

        if current is None:
            continue

        m_stmt = STATEMENT.match(line)
        if not m_stmt:
            continue

        kind, idx, stmt_text = m_stmt.group(1), m_stmt.group(2), m_stmt.group(3)
        ministry_key = f"{current.block_id}-{kind}{idx}"
        current.statements.append(
            Statement(
                ministry_key=ministry_key,
                block_id=current.block_id,
                topic_prefix=current.topic_prefix,
                kind=kind,
                index=idx,
                text=stmt_text,
                correct=(kind == "V"),
                figure_ref=current.figure_ref,
            )
        )

    return blocks


def parse_listato_file(path: Path) -> list[QuestionBlock]:
    text = path.read_text(encoding="utf-8", errors="replace")
    return parse_listato_text(text)


def compute_baseline(blocks: list[QuestionBlock]) -> dict:
    by_topic: dict[str, dict] = {}
    total_blocks = len(blocks)
    total_stmts = 0
    blocks_with_figure = 0
    vero = falso = 0

    for b in blocks:
        if b.figure_ref is not None:
            blocks_with_figure += 1
        tp = b.topic_prefix
        if tp not in by_topic:
            by_topic[tp] = {
                "topic_id": f"T{tp}",
                "name": TOPIC_NAMES.get(tp, f"Capitolo {tp}"),
                "blocks": 0,
                "statements": 0,
                "blocks_with_figure_ref": 0,
                "vero": 0,
                "falso": 0,
            }
        by_topic[tp]["blocks"] += 1
        if b.figure_ref is not None:
            by_topic[tp]["blocks_with_figure_ref"] += 1
        for s in b.statements:
            total_stmts += 1
            by_topic[tp]["statements"] += 1
            if s.correct:
                vero += 1
                by_topic[tp]["vero"] += 1
            else:
                falso += 1
                by_topic[tp]["falso"] += 1

    topics = [by_topic[k] for k in sorted(by_topic.keys())]
    return {
        "totals": {
            "blocks": total_blocks,
            "statements": total_stmts,
            "blocks_with_figure_ref": blocks_with_figure,
            "vero": vero,
            "falso": falso,
        },
        "topics": topics,
    }