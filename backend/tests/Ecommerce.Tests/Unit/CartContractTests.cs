using System.Net;
using System.Net.Http.Json;
using System.Text.Json;
using Ecommerce.Api.Common.Errors;
using Ecommerce.Api.Common.Languages;
using Ecommerce.Api.Modules.Cart.Contracts;
using Microsoft.AspNetCore.Mvc;
using Microsoft.Extensions.DependencyInjection;

namespace Ecommerce.Tests.Unit;

[ApiExplorerSettings(IgnoreApi = true)]
[Route("__cart_contract")]
public sealed class CartContractProbeController : ApiControllerBase
{
    [HttpPost("add")]
    public IActionResult Add(AddCartItemRequest request) => Success(request);

    [HttpPut("update")]
    public IActionResult Update(UpdateCartItemRequest request) => Success(request);
}

public class CartContractTests
{
    [Theory]
    [InlineData(-1, HttpStatusCode.UnprocessableEntity)]
    [InlineData(0, HttpStatusCode.UnprocessableEntity)]
    [InlineData(1, HttpStatusCode.OK)]
    [InlineData(99, HttpStatusCode.OK)]
    [InlineData(100, HttpStatusCode.UnprocessableEntity)]
    public async Task Add_and_update_validate_quantity(int quantity, HttpStatusCode expected)
    {
        using var host = TestHost.Create(s => s.AddControllers()
            .AddApplicationPart(typeof(CartContractProbeController).Assembly));
        using var client = host.CreateClient();
        using var add = await client.PostAsJsonAsync("/__cart_contract/add", new AddCartItemRequest(Guid.NewGuid(), quantity));
        using var update = await client.PutAsJsonAsync("/__cart_contract/update", new UpdateCartItemRequest(quantity));

        Assert.Equal(expected, add.StatusCode);
        Assert.Equal(expected, update.StatusCode);
        if (expected == HttpStatusCode.UnprocessableEntity)
        {
            await AssertFieldError(add, "quantity", MessageCodes.OutOfRange);
            await AssertFieldError(update, "quantity", MessageCodes.OutOfRange);
        }
    }

    [Theory]
    [InlineData(false)]
    [InlineData(true)]
    public async Task Add_requires_a_nonempty_product_id(bool omitProductId)
    {
        using var host = TestHost.Create(s => s.AddControllers()
            .AddApplicationPart(typeof(CartContractProbeController).Assembly));
        using var client = host.CreateClient();
        object body = omitProductId ? new { quantity = 1 } : new AddCartItemRequest(Guid.Empty, 1);
        using var response = await client.PostAsJsonAsync("/__cart_contract/add", body);

        Assert.Equal(HttpStatusCode.UnprocessableEntity, response.StatusCode);
        await AssertFieldError(response, "productId", MessageCodes.EnterCorrect);
    }

    [Fact]
    public void Total_quantity_is_the_sum_across_lines()
    {
        var cart = new CartDto(Guid.NewGuid(),
            [new(Guid.NewGuid(), "A", 1m, 99), new(Guid.NewGuid(), "B", 2m, 2)]);

        Assert.Equal(101, cart.TotalQuantity);
    }

    private static async Task AssertFieldError(HttpResponseMessage response, string field, string code)
    {
        var body = await response.Content.ReadFromJsonAsync<JsonElement>();
        Assert.Equal(code, body.GetProperty("message").GetProperty(field).GetProperty("code").GetString());
    }
}
