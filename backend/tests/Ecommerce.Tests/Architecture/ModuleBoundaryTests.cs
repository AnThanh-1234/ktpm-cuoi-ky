using System.Reflection;
using Ecommerce.Api.Common.Events;
using NetArchTest.Rules;

namespace Ecommerce.Tests.Architecture;

/// <summary>Module chỉ được dùng Contracts của module khác; Common không được phụ thuộc Modules.</summary>
public class ModuleBoundaryTests
{
    private static readonly Assembly Api = typeof(DomainEvent).Assembly;
    private const string Root = "Ecommerce.Api.Modules";

    public static readonly string[] ModuleNames =
        ["Identity", "Catalog", "Inventory", "Cart", "Promotion", "Ordering", "Payment", "Shipping", "Notification", "Review"];

    public static TheoryData<string> Modules => new(ModuleNames);

    [Theory]
    [MemberData(nameof(Modules))]
    public void Module_only_depends_on_Contracts_of_other_modules(string module)
    {
        // Mọi type không nằm trong Contracts của các module KHÁC = nội bộ của module đó.
        var foreignInternals = Api.GetTypes()
            .Where(t => t.Namespace is not null)
            .Where(t => ModuleNames.Where(m => m != module)
                .Any(m => t.Namespace!.StartsWith($"{Root}.{m}")))
            .Where(t => !t.Namespace!.Contains(".Contracts"))
            .Select(t => t.FullName!)
            .ToArray();

        if (foreignInternals.Length == 0) return;

        var result = Types.InAssembly(Api)
            .That().ResideInNamespaceStartingWith($"{Root}.{module}")
            .ShouldNot().HaveDependencyOnAny(foreignInternals)
            .GetResult();

        Assert.True(result.IsSuccessful,
            $"Module {module} dùng nội bộ của module khác: {string.Join(", ", result.FailingTypeNames ?? [])}");
    }

    [Fact]
    public void Common_does_not_depend_on_Modules()
    {
        var result = Types.InAssembly(Api)
            .That().ResideInNamespaceStartingWith("Ecommerce.Api.Common")
            .ShouldNot().HaveDependencyOn(Root)
            .GetResult();

        Assert.True(result.IsSuccessful, string.Join(", ", result.FailingTypeNames ?? []));
    }
}
