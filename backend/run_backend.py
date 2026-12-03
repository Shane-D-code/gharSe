"""Script to start the GharSe backend server."""
import asyncio
import sys
import os

# Add the backend directory to the path
sys.path.insert(0, os.path.dirname(__file__))

async def init_database():
    """Initialize database tables."""
    from app.database.session import init_db, close_db
    await init_db()
    print("Database tables initialized")
    await close_db()

def main():
    """Main entry point."""
    import uvicorn
    
    # Initialize database first
    asyncio.run(init_database())
    
    # Start the server
    uvicorn.run(
        "app.main:app",
        host="0.0.0.0",
        port=8000,
        reload=True,
        log_level="info",
    )

if __name__ == "__main__":
    main()