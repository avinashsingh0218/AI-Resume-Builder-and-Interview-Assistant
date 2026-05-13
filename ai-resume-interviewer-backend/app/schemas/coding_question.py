from pydantic import BaseModel
from typing import Optional, List, Any
from enum import Enum


class TopicEnum(str, Enum):
    arrays       = "Arrays"
    strings      = "Strings"
    linked_list  = "Linked List"
    stack        = "Stack"
    queue        = "Queue"
    trees        = "Trees"
    graphs       = "Graphs"
    dp           = "DP"
    sql          = "SQL"
    oop          = "OOP"


class DifficultyEnum(str, Enum):
    easy   = "Easy"
    medium = "Medium"
    hard   = "Hard"


class TestCase(BaseModel):
    input: Any
    output: Any


class CodingQuestionOut(BaseModel):
    id:              int
    topic:           str
    difficulty:      str
    question:        str
    starter_code:    Optional[str]
    expected_answer: Optional[str]
    test_cases:      Optional[List[TestCase]]
    tags:            Optional[List[str]]

    class Config:
        from_attributes = True
