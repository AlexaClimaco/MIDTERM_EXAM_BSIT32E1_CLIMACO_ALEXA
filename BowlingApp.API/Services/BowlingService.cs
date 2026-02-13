using BowlingApp.API.Models;

namespace BowlingApp.API.Services;

public class BowlingService
{
    /// <summary>
    /// Calculate scores for all frames of a player.
    /// This handles strikes, spares, and the 10th frame bonus.
    /// </summary>
    public void CalculateScores(Player player)
    {
        var frames = player.Frames.OrderBy(f => f.FrameNumber).ToList();
        int runningTotal = 0;

        for (int i = 0; i < frames.Count; i++)
        {
            var frame = frames[i];
            
            // Skip if frame has no rolls yet
            if (frame.Roll1 == null)
            {
                frame.Score = null;
                continue;
            }

            int frameScore = 0;

            if (frame.FrameNumber == 10)
            {
                // 10th frame: just sum all rolls (no bonus)
                frameScore = (frame.Roll1 ?? 0) + (frame.Roll2 ?? 0) + (frame.Roll3 ?? 0);
                
                if (frame.IsComplete)
                {
                    runningTotal += frameScore;
                    frame.Score = runningTotal;
                }
            }
            else if (frame.IsStrike)
            {
                // Strike: 10 + next 2 rolls
                var nextTwoRolls = GetNextTwoRolls(frames, i);
                if (nextTwoRolls.HasValue)
                {
                    frameScore = 10 + nextTwoRolls.Value;
                    runningTotal += frameScore;
                    frame.Score = runningTotal;
                }
                else
                {
                    frame.Score = null; // Waiting for bonus rolls
                }
            }
            else if (frame.IsSpare)
            {
                // Spare: 10 + next 1 roll
                var nextRoll = GetNextRoll(frames, i);
                if (nextRoll.HasValue)
                {
                    frameScore = 10 + nextRoll.Value;
                    runningTotal += frameScore;
                    frame.Score = runningTotal;
                }
                else
                {
                    frame.Score = null; // Waiting for bonus roll
                }
            }
            else
            {
                // Open frame
                frameScore = (frame.Roll1 ?? 0) + (frame.Roll2 ?? 0);
                if (frame.IsComplete)
                {
                    runningTotal += frameScore;
                    frame.Score = runningTotal;
                }
            }
        }

        // Update player's total score
        var lastScoredFrame = frames.LastOrDefault(f => f.Score.HasValue);
        player.TotalScore = lastScoredFrame?.Score ?? 0;
    }

    private int? GetNextRoll(List<Frame> frames, int currentIndex)
    {
        if (currentIndex + 1 < frames.Count)
        {
            var nextFrame = frames[currentIndex + 1];
            return nextFrame.Roll1;
        }
        return null;
    }

    private int? GetNextTwoRolls(List<Frame> frames, int currentIndex)
    {
        if (currentIndex + 1 >= frames.Count)
            return null;

        var nextFrame = frames[currentIndex + 1];
        
        if (nextFrame.Roll1 == null)
            return null;

        if (nextFrame.FrameNumber == 10)
        {
            // 10th frame always has Roll2 available after Roll1
            if (nextFrame.Roll2 == null)
                return null;
            return nextFrame.Roll1 + nextFrame.Roll2;
        }

        if (nextFrame.IsStrike)
        {
            // Next frame is a strike, need to look at the frame after
            if (currentIndex + 2 < frames.Count)
            {
                var frameAfterNext = frames[currentIndex + 2];
                if (frameAfterNext.Roll1 == null)
                    return null;
                return 10 + frameAfterNext.Roll1;
            }
            return null;
        }
        else
        {
            // Not a strike, use both rolls from next frame
            if (nextFrame.Roll2 == null)
                return null;
            return nextFrame.Roll1 + nextFrame.Roll2;
        }
    }

    /// <summary>
    /// Process a roll for a player
    /// </summary>
    public Frame ProcessRoll(Player player, int pins)
    {
        var currentFrame = player.Frames
            .OrderBy(f => f.FrameNumber)
            .FirstOrDefault(f => !f.IsComplete);

        if (currentFrame == null)
            throw new InvalidOperationException("No active frame available");

        if (currentFrame.FrameNumber == 10)
        {
            ProcessTenthFrame(currentFrame, pins);
        }
        else
        {
            ProcessRegularFrame(currentFrame, pins);
        }

        // Recalculate all scores
        CalculateScores(player);

        return currentFrame;
    }

    private void ProcessRegularFrame(Frame frame, int pins)
    {
        if (frame.Roll1 == null)
        {
            frame.Roll1 = pins;
            if (pins == 10)
            {
                frame.IsStrike = true;
                frame.IsComplete = true;
            }
        }
        else
        {
            frame.Roll2 = pins;
            if (frame.Roll1 + pins == 10)
            {
                frame.IsSpare = true;
            }
            frame.IsComplete = true;
        }
    }

    private void ProcessTenthFrame(Frame frame, int pins)
    {
        if (frame.Roll1 == null)
        {
            frame.Roll1 = pins;
            if (pins == 10)
            {
                frame.IsStrike = true;
            }
        }
        else if (frame.Roll2 == null)
        {
            frame.Roll2 = pins;
            
            // Check for spare (only if first roll wasn't a strike)
            if (!frame.IsStrike && frame.Roll1 + pins == 10)
            {
                frame.IsSpare = true;
            }
            
            // If no strike or spare, frame is complete after 2 rolls
            if (!frame.IsStrike && !frame.IsSpare)
            {
                frame.IsComplete = true;
            }
        }
        else
        {
            // Third roll (bonus)
            frame.Roll3 = pins;
            frame.IsComplete = true;
        }
    }
}
