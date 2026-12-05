namespace Ecommerce.Api.Modules.Review.Entities;

public sealed class Review
{
    private Review() { }

    public Guid Id { get; private set; }
    public Guid ProductId { get; private set; }
    public Guid CustomerId { get; private set; }
    public int Rating { get; private set; }
    public string Comment { get; private set; } = "";
    public DateTimeOffset CreatedAt { get; private set; }
    public DateTimeOffset UpdatedAt { get; private set; }

    public static Review Create(Guid productId, Guid customerId, int rating, string? comment, DateTimeOffset now)
        => new()
        {
            Id = Guid.NewGuid(),
            ProductId = productId,
            CustomerId = customerId,
            Rating = rating,
            Comment = Normalize(comment),
            CreatedAt = now,
            UpdatedAt = now,
        };

    public void Update(int rating, string? comment, DateTimeOffset now)
    {
        Rating = rating;
        Comment = Normalize(comment);
        UpdatedAt = now;
    }

    private static string Normalize(string? comment) => (comment ?? "").Trim();
}
