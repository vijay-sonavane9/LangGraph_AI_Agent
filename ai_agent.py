import os
from dotenv import load_dotenv
from langchain_groq import ChatGroq
from langchain_openai import ChatOpenAI
from langchain_community.tools.tavily_search import TavilySearchResults
from langgraph.prebuilt import create_react_agent
from langchain_core.messages.ai import AIMessage

# Load env variables if not using pipenv
load_dotenv()

GROQ_API_KEY = os.environ.get("GROQ_API_KEY")
TAVILY_API_KEY = os.environ.get("TAVILY_API_KEY")
OPENAI_API_KEY = os.environ.get("OPENAI_API_KEY")

def get_response_from_ai_agent(llm_id, query, allow_search, system_prompt, provider):
    # Setup OpenAI as the backup/fallback model
    backup_llm = ChatOpenAI(model="gpt-4o-mini")

    if provider == "Groq":
        # Primary is Groq, Backup is OpenAI
        primary_llm = ChatGroq(model=llm_id)
        llm = primary_llm.with_fallbacks([backup_llm])
    elif provider == "OpenAI":
        # If user explicitly selects OpenAI, use it directly
        llm = ChatOpenAI(model=llm_id)
    else:
        raise ValueError("Invalid Provider")

    # Setup Tools
    tools = [TavilySearchResults(max_results=2)] if allow_search else []
    
    # Create Agent
    agent = create_react_agent(
        model=llm,
        tools=tools,
        state_modifier=system_prompt
    )
    
    # Invoke Agent
    state = {"messages": [("user", query)]}
    response = agent.invoke(state)
    
    # Extract AI Response
    messages = response.get("messages")
    ai_messages = [message.content for message in messages if isinstance(message, AIMessage)]
    
    return ai_messages[-1]