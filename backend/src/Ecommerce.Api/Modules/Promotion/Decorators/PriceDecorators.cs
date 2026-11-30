using Ecommerce.Api.Modules.Promotion.Contracts;

namespace Ecommerce.Api.Modules.Promotion.Decorators;

public sealed class BasePrice(decimal amount) : IPriceComponent
{
    public decimal GetPrice() => amount;
}

public sealed class VoucherDecorator(IPriceComponent inner, decimal discount) : PriceDecorator(inner)
{
    public override decimal GetPrice() => Math.Max(0m, Inner.GetPrice() - Math.Max(0m, discount));
}

public sealed class FreeShipDecorator(IPriceComponent inner, decimal fee) : PriceDecorator(inner)
{
    public override decimal GetPrice() => Math.Max(0m, Inner.GetPrice() - Math.Max(0m, fee));
}
