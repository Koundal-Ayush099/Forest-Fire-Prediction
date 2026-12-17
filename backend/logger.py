
import logging

from pathlib import Path
from logging.handlers import RotatingFileHandler


BASE_DIR = Path(__file__).resolve().parents[1]

LOG_DIR = BASE_DIR / "logs"

LOG_DIR.mkdir(parents=True, exist_ok=True)


logger = logging.getLogger("forest_fire_api")

logger.setLevel(logging.INFO)
logger.propagate = False


formatter = logging.Formatter(
    "%(asctime)s | %(levelname)s | %(message)s"
)


if not logger.handlers:

    app_handler = RotatingFileHandler(
        LOG_DIR / "app.log",
        maxBytes=5 * 1024 * 1024,
        backupCount=3,
        encoding="utf-8"
    )

    app_handler.setLevel(logging.INFO)
    app_handler.setFormatter(formatter)


    error_handler = RotatingFileHandler(
        LOG_DIR / "error.log",
        maxBytes=5 * 1024 * 1024,
        backupCount=3,
        encoding="utf-8"
    )

    error_handler.setLevel(logging.ERROR)
    error_handler.setFormatter(formatter)


    logger.addHandler(app_handler)
    logger.addHandler(error_handler)
