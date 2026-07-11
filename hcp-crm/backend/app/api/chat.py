from fastapi import APIRouter
from pydantic import BaseModel
from langchain_core.messages import HumanMessage, AIMessage
from app.agent.graph import graph

router = APIRouter()

class ChatIn(BaseModel):
    messages: list  # [{role: "user"|"assistant", content: str}]

@router.post("")
def chat(inp: ChatIn):
    # Convert incoming dicts to LangChain message objects
    lc_msgs = []
    for m in inp.messages:
        if m["role"] == "user":
            lc_msgs.append(HumanMessage(content=m["content"]))
        else:
            lc_msgs.append(AIMessage(content=m["content"]))

    # Run the LangGraph agent
    result = graph.invoke({"messages": lc_msgs})

    # Collect every tool call the agent made
    tool_calls = []
    for m in result["messages"]:
        for tc in (getattr(m, "tool_calls", None) or []):
            tool_calls.append({"name": tc["name"], "args": tc["args"]})

    # Final assistant reply
    reply = result["messages"][-1].content or "Done."

    return {"reply": reply, "tool_calls": tool_calls}
