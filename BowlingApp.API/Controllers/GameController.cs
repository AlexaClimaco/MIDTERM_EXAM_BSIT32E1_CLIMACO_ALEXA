using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using BowlingApp.API.Data;
using BowlingApp.API.Models;
using BowlingApp.API.Services;

namespace BowlingApp.API.Controllers;

[ApiController]
[Route("api/[controller]")]
public class GameController : ControllerBase
{
    private readonly BowlingContext _context;
    private readonly BowlingService _bowlingService;

    public GameController(BowlingContext context, BowlingService bowlingService)
    {
        _context = context;
        _bowlingService = bowlingService;
    }

    /// <summary>
    /// POST /api/game
    /// Create a new game with players and initialize empty frames
    /// </summary>
    [HttpPost]
    public async Task<ActionResult<Game>> CreateGame([FromBody] CreateGameRequest request)
    {
        // TODO: Implement this endpoint
        // 1. Validate that PlayerNames is not empty (max 4 players)
        // 2. Create a new Game
        // 3. For each player name:
        //    - Create a Player
        //    - Create 10 empty Frames for the player
        // 4. Save to database
        // 5. Return the created game with players and frames

        if (request.PlayerNames == null || request.PlayerNames.Count == 0)
        {
            return BadRequest("At least one player is required");
        }

        if (request.PlayerNames.Count > 4)
        {
            return BadRequest("Maximum 4 players allowed");
        }

        var game = new Game
        {
            CreatedAt = DateTime.UtcNow,
            CurrentPlayerIndex = 0
        };

        foreach (var name in request.PlayerNames)
        {
            var player = new Player
            {
                Name = name,
                CurrentFrameIndex = 0
            };

            // Initialize 10 frames for the player
            for (int i = 1; i <= 10; i++)
            {
                player.Frames.Add(new Frame { FrameNumber = i });
            }

            game.Players.Add(player);
        }

        _context.Games.Add(game);
        await _context.SaveChangesAsync();

        return CreatedAtAction(nameof(GetGame), new { id = game.Id }, game);
    }

    /// <summary>
    /// GET /api/game/{id}
    /// Get a game by ID with all players and their frames/scores
    /// </summary>
    [HttpGet("{id}")]
    public async Task<ActionResult<Game>> GetGame(int id)
    {
        // TODO: Implement this endpoint
        // 1. Find the game by ID
        // 2. Include Players and their Frames
        // 3. Return 404 if not found
        // 4. Return the game

        var game = await _context.Games
            .Include(g => g.Players)
                .ThenInclude(p => p.Frames.OrderBy(f => f.FrameNumber))
            .FirstOrDefaultAsync(g => g.Id == id);

        if (game == null)
        {
            return NotFound();
        }

        return game;
    }

    /// <summary>
    /// POST /api/game/{id}/roll
    /// Record a roll for a player
    /// </summary>
    [HttpPost("{id}/roll")]
    public async Task<ActionResult<Game>> Roll(int id, [FromBody] RollRequest request)
    {
        // TODO: Implement this endpoint
        // 1. Find the game and include players/frames
        // 2. Validate the request (pins 0-10, valid player)
        // 3. Find the player's current frame
        // 4. Apply bowling logic:
        //    - Record the roll
        //    - Check for strike/spare
        //    - Calculate scores (including looking back for bonus)
        // 5. Advance turn/frame as needed
        // 6. Save and return updated game

        var game = await _context.Games
            .Include(g => g.Players)
                .ThenInclude(p => p.Frames.OrderBy(f => f.FrameNumber))
            .FirstOrDefaultAsync(g => g.Id == id);

        if (game == null)
        {
            return NotFound("Game not found");
        }

        if (request.Pins < 0 || request.Pins > 10)
        {
            return BadRequest("Pins must be between 0 and 10");
        }

        var player = game.Players.FirstOrDefault(p => p.Id == request.PlayerId);
        if (player == null)
        {
            return BadRequest("Player not found in this game");
        }

        // Get current frame
        var currentFrame = player.Frames
            .OrderBy(f => f.FrameNumber)
            .FirstOrDefault(f => !f.IsComplete);

        if (currentFrame == null)
        {
            return BadRequest("Player has completed all frames");
        }

        // Validate pins don't exceed remaining pins (except 10th frame)
        if (currentFrame.FrameNumber < 10 && currentFrame.Roll1 != null)
        {
            var remaining = 10 - currentFrame.Roll1.Value;
            if (request.Pins > remaining)
            {
                return BadRequest($"Cannot knock down more than {remaining} pins");
            }
        }

        try
        {
            _bowlingService.ProcessRoll(player, request.Pins);
        }
        catch (InvalidOperationException ex)
        {
            return BadRequest(ex.Message);
        }

        // Check if current frame is complete and advance to next player/frame
        if (currentFrame.IsComplete)
        {
            player.CurrentFrameIndex++;
            
            // Move to next player
            game.CurrentPlayerIndex++;
            if (game.CurrentPlayerIndex >= game.Players.Count)
            {
                game.CurrentPlayerIndex = 0;
            }

            // Check if game is complete
            game.IsComplete = game.Players.All(p => 
                p.Frames.All(f => f.IsComplete));
        }

        await _context.SaveChangesAsync();

        return game;
    }
}
