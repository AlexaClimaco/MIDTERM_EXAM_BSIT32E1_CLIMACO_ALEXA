namespace BowlingApp.API.Models;

public class Frame
{
    public int Id { get; set; }
    public int FrameNumber { get; set; } // 1-10
    public int? Roll1 { get; set; }
    public int? Roll2 { get; set; }
    public int? Roll3 { get; set; } // Only for 10th frame bonus
    public int? Score { get; set; } // Cumulative score up to this frame
    public bool IsStrike { get; set; }
    public bool IsSpare { get; set; }
    public bool IsComplete { get; set; }
    
    public int PlayerId { get; set; }
    public Player Player { get; set; } = null!;
}
