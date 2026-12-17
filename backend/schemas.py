
from pydantic import BaseModel, Field


class PredictionRequest(BaseModel):

    temperature: float = Field(allow_inf_nan=False)

    humidity: float = Field(ge=0, le=100)

    wind_speed: float = Field(ge=0, allow_inf_nan=False)

    rainfall: float = Field(ge=0, allow_inf_nan=False)

    region: str = Field(min_length=1)


class PredictionResponse(BaseModel):

    prediction: int = Field(ge=0, le=1)

    classification: str

    fire_probability: float = Field(ge=0, le=1)

    no_fire_probability: float = Field(ge=0, le=1)
