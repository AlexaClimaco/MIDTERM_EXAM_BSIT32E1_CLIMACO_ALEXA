namespace BowlingApp.API.Models;

public class CreateGameRequest
{
    public List<string> PlayerNames { get; set; } = new();
}

public class RollRequest
{
    public int PlayerId { get; set; }
    public int Pins { get; set; }
}
