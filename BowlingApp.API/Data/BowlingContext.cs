using Microsoft.EntityFrameworkCore;
using BowlingApp.API.Models;

namespace BowlingApp.API.Data;

public class BowlingContext : DbContext
{
    public BowlingContext(DbContextOptions<BowlingContext> options) : base(options)
    {
    }

    public DbSet<Game> Games => Set<Game>();
    public DbSet<Player> Players => Set<Player>();
    public DbSet<Frame> Frames => Set<Frame>();

    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        modelBuilder.Entity<Game>()
            .HasMany(g => g.Players)
            .WithOne(p => p.Game)
            .HasForeignKey(p => p.GameId)
            .OnDelete(DeleteBehavior.Cascade);

        modelBuilder.Entity<Player>()
            .HasMany(p => p.Frames)
            .WithOne(f => f.Player)
            .HasForeignKey(f => f.PlayerId)
            .OnDelete(DeleteBehavior.Cascade);
    }
}
