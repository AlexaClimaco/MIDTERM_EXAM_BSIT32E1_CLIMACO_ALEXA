namespace BowlingApp.API.Models;

public class Player
{
    public int Id { get; set; }
    public string Name { get; set; } = string.Empty;
    public int TotalScore { get; set; }
    public int CurrentFrameIndex { get; set; } // 0-9 (representing frames 1-10)
    
    public int GameId { get; set; }
    public Game Game { get; set; } = null!;
    public List<Frame> Frames { get; set; } = new();
}
