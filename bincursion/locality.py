"""Manual coverage checks for the Bhopal pilot."""

from typing import Literal

Coverage = Literal["confirmed", "needs_clarification", "out_of_coverage"]


def confirm_ward(ward: str | None) -> Coverage:
    """Accept a ward number from the selector, never infer one from an area name."""
    if not isinstance(ward, str):
        return "needs_clarification"
    number = ward.strip().casefold().removeprefix("ward ").strip()
    if not number.isascii() or not number.isdecimal() or len(number) > 2:
        return "needs_clarification"
    if not 1 <= int(number) <= 85:
        return "needs_clarification"
    if number == "48":
        return "confirmed"
    return "out_of_coverage"
