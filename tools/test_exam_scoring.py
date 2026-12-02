#!/usr/bin/env python3
"""Normative exam scoring: 30 questions, max 3 errors to pass (DM 27/10/2021)."""

from __future__ import annotations


def score_answers(answers: list[bool | None], correct: list[bool]) -> tuple[int, bool]:
    errors = 0
    for i, truth in enumerate(correct):
        user = answers[i] if i < len(answers) else None
        if user is None or user != truth:
            errors += 1
    return errors, errors <= 3


def test_pass_at_three_errors():
    correct = [True] * 30
    answers = [False, False, False] + [True] * 27
    err, passed = score_answers(answers, correct)
    assert err == 3 and passed


def test_fail_at_four_errors():
    correct = [True] * 30
    answers = [False] * 4 + [True] * 26
    err, passed = score_answers(answers, correct)
    assert err == 4 and not passed


def test_empty_counts_as_error():
    correct = [True] * 30
    answers: list[bool | None] = [None] * 30
    err, passed = score_answers(answers, correct)
    assert err == 30 and not passed


def main() -> int:
    test_pass_at_three_errors()
    test_fail_at_four_errors()
    test_empty_counts_as_error()
    print("exam scoring tests OK")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())