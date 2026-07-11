from langgraph.graph import StateGraph, END
from langgraph.prebuilt import ToolNode, tools_condition
from langchain_groq import ChatGroq
from langchain_core.messages import SystemMessage
from typing import TypedDict, Annotated
from langgraph.graph.message import add_messages
from app.agent.tools import TOOLS  # list of @tool decorated fns

class State(TypedDict):
    messages: Annotated[list, add_messages]

llm = ChatGroq(model="llama-3.3-70b-versatile", temperature=0).bind_tools(TOOLS)

SYSTEM = SystemMessage(content=(
  "You are a CRM assistant. When the user describes a doctor visit, "
  "call log_interaction with extracted fields (hcp_name, date, sentiment, "
  "notes, products, follow_up). For edits, call edit_interaction with the "
  "single field to change. Never ask the user to fill the form manually."
))

def chatbot(state: State):
    return {"messages": [llm.invoke([SYSTEM] + state["messages"])]}

builder = StateGraph(State)
builder.add_node("chatbot", chatbot)
builder.add_node("tools", ToolNode(TOOLS))
builder.set_entry_point("chatbot")
builder.add_conditional_edges("chatbot", tools_condition)
builder.add_edge("tools", "chatbot")
graph = builder.compile()
