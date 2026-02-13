namespace BowlingApp.API.Models;

public class Game
{
    public int Id { get; set; }
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
    public int CurrentPlayerIndex { get; set; } // Index of current player (0-based)
    public bool IsComplete { get; set; }
    
    public List<Player> Players { get; set; } = new();
}
