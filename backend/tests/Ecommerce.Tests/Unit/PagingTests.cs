using System.Net;
using System.Net.Http.Json;
using System.Text.Json;
using Ecommerce.Api.Common.Languages;
using Ecommerce.Api.Common.Paging;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.DependencyInjection;

namespace Ecommerce.Tests.Unit;

public class PagingTests
{
    // ---------- ToPageAsync / PageDto (DB trong bộ nhớ) ----------
    public class Row { public int Id { get; set; } public string Name { get; set; } = ""; }

    public class PagingDb(DbContextOptions<PagingDb> o) : DbContext(o)
    {
        public DbSet<Row> Rows => Set<Row>();
    }

    private static async Task<PagingDb> Seeded(int count)
    {
        var db = new PagingDb(new DbContextOptionsBuilder<PagingDb>().UseInMemoryDatabase(Guid.NewGuid().ToString()).Options);
        db.Rows.AddRange(Enumerable.Range(1, count).Select(i => new Row { Id = i, Name = $"r{i:00}" }));
        await db.SaveChangesAsync();
        return db;
    }

    private static IQueryable<Row> Ordered(PagingDb db) => db.Rows.OrderBy(r => r.Id);

    [Fact]
    public async Task First_page_has_a_full_page_and_a_next_page()
    {
        using var db = await Seeded(25);
        var p = await Ordered(db).ToPageAsync(new PageOptions { Page = 1, Take = 10 });

        Assert.Equal(10, p.PageRows);
        Assert.Equal(25, p.TotalItem);
        Assert.Equal(3, p.TotalPage);
        Assert.False(p.HasPreviousPage);
        Assert.True(p.HasNextPage);
        Assert.Equal("r01", p.Data[0].Name);
        Assert.Equal("r10", p.Data[^1].Name);
    }

    [Fact]
    public async Task Last_page_is_partial_and_has_no_next_page()
    {
        using var db = await Seeded(25);
        var p = await Ordered(db).ToPageAsync(new PageOptions { Page = 3, Take = 10 });

        Assert.Equal(5, p.PageRows);
        Assert.True(p.HasPreviousPage);
        Assert.False(p.HasNextPage);
        Assert.Equal("r21", p.Data[0].Name);
        Assert.Equal("r25", p.Data[^1].Name);
    }

    [Fact]
    public async Task Pages_are_contiguous_and_do_not_overlap()
    {
        using var db = await Seeded(25);
        var all = new List<int>();
        for (var page = 1; page <= 3; page++)
            all.AddRange((await Ordered(db).ToPageAsync(new PageOptions { Page = page, Take = 10 })).Data.Select(r => r.Id));

        Assert.Equal(Enumerable.Range(1, 25), all);
    }

    [Fact]
    public async Task Page_beyond_the_end_is_empty_but_keeps_the_totals()
    {
        using var db = await Seeded(25);
        var p = await Ordered(db).ToPageAsync(new PageOptions { Page = 9, Take = 10 });

        Assert.Empty(p.Data);
        Assert.Equal(0, p.PageRows);
        Assert.Equal(25, p.TotalItem);
        Assert.Equal(3, p.TotalPage);
        Assert.False(p.HasNextPage);
        Assert.True(p.HasPreviousPage);
    }

    [Fact]
    public async Task Empty_result_has_zero_pages()
    {
        using var db = await Seeded(0);
        var p = await Ordered(db).ToPageAsync(new PageOptions());

        Assert.Empty(p.Data);
        Assert.Equal(0, p.TotalItem);
        Assert.Equal(0, p.TotalPage);
        Assert.False(p.HasNextPage);
        Assert.False(p.HasPreviousPage);
    }

    [Theory]
    [InlineData(20, 20, 1)]   // vừa đúng 1 trang
    [InlineData(21, 20, 2)]
    [InlineData(1, 50, 1)]
    public async Task TotalPage_rounds_up(int count, int take, int expectedPages)
    {
        using var db = await Seeded(count);
        var p = await Ordered(db).ToPageAsync(new PageOptions { Take = take });
        Assert.Equal(expectedPages, p.TotalPage);
    }

    [Fact]
    public async Task Map_changes_the_rows_but_keeps_paging_info()
    {
        using var db = await Seeded(25);
        var p = (await Ordered(db).ToPageAsync(new PageOptions { Page = 2, Take = 10 })).Map(r => r.Name.ToUpperInvariant());

        Assert.Equal(2, p.Page);
        Assert.Equal(10, p.Take);
        Assert.Equal(25, p.TotalItem);
        Assert.Equal(3, p.TotalPage);
        Assert.Equal("R11", p.Data[0]);
    }

    [Fact]
    public void Defaults_match_the_SSR_contract()
    {
        var o = new PageOptions();
        Assert.Equal(1, o.Page);
        Assert.Equal(20, o.Take);
        Assert.Equal(0, o.Skip);
        Assert.Equal(40, new PageOptions { Page = 3, Take = 20 }.Skip);
    }

    // ---------- Qua HTTP: /admin/users dùng PageOptions ----------
    private static async Task<HttpClient> AdminClient(Microsoft.AspNetCore.Mvc.Testing.WebApplicationFactory<Program> f)
    {
        var c = f.CreateClient();
        var r = await c.PostAsJsonAsync("/auth/login", new { email = "admin@shop.local", password = "Admin@123456" });
        Assert.Equal(HttpStatusCode.OK, r.StatusCode);
        return c;
    }

    private static string Code(JsonElement body, string field)
        => body.GetProperty("message").GetProperty(field).GetProperty("code").GetString()!;

    [Fact]
    public async Task Endpoint_returns_the_shared_page_shape_the_FE_expects()
    {
        using var f = TestHost.Create();
        var c = await AdminClient(f);
        for (var i = 0; i < 3; i++)
            await c.PostAsJsonAsync("/auth/register", new { name = $"N{i}", email = $"p{i}@t.com", password = "Abcdef1!", confirmPassword = "Abcdef1!" });

        var admin = await AdminClient(f);
        var d = (await (await admin.GetAsync("/admin/users?page=1&take=2")).Content.ReadFromJsonAsync<JsonElement>()).GetProperty("data");

        foreach (var name in new[] { "page", "take", "totalItem", "totalPage", "pageRows", "hasPreviousPage", "hasNextPage", "data" })
            Assert.True(d.TryGetProperty(name, out _), $"thiếu thuộc tính {name}");
        Assert.Equal(1, d.GetProperty("page").GetInt32());
        Assert.Equal(2, d.GetProperty("take").GetInt32());
        Assert.Equal(2, d.GetProperty("pageRows").GetInt32());
        Assert.True(d.GetProperty("totalItem").GetInt32() >= 4);   // admin + 3
        Assert.True(d.GetProperty("hasNextPage").GetBoolean());
        Assert.False(d.GetProperty("hasPreviousPage").GetBoolean());
    }

    [Theory]
    [InlineData("page=0", "page", MessageCodes.OutOfRange)]
    [InlineData("page=-3", "page", MessageCodes.OutOfRange)]
    [InlineData("take=0", "take", MessageCodes.OutOfRange)]
    [InlineData("take=51", "take", MessageCodes.OutOfRange)]
    [InlineData("page=abc", "page", MessageCodes.EnterCorrect)]
    [InlineData("take=1.5", "take", MessageCodes.EnterCorrect)]
    public async Task Invalid_paging_parameters_are_422_on_that_field(string query, string field, string code)
    {
        using var f = TestHost.Create();
        var admin = await AdminClient(f);
        var r = await admin.GetAsync($"/admin/users?{query}");

        Assert.Equal(HttpStatusCode.UnprocessableEntity, r.StatusCode);
        Assert.Equal(code, Code(await r.Content.ReadFromJsonAsync<JsonElement>(), field));
    }

    [Fact]
    public async Task Take_defaults_to_20_and_the_range_error_names_the_limits()
    {
        using var f = TestHost.Create();
        var admin = await AdminClient(f);

        var d = (await (await admin.GetAsync("/admin/users")).Content.ReadFromJsonAsync<JsonElement>()).GetProperty("data");
        Assert.Equal(20, d.GetProperty("take").GetInt32());

        var bad = await (await admin.GetAsync("/admin/users?take=99")).Content.ReadFromJsonAsync<JsonElement>();
        var param = bad.GetProperty("message").GetProperty("take").GetProperty("param").EnumerateArray().Select(x => x.GetString()).ToArray();
        Assert.Equal(["take", "1", "50"], param);
    }

    [Fact]
    public async Task Filters_still_work_together_with_paging()
    {
        using var f = TestHost.Create();
        var anon = f.CreateClient();
        for (var i = 0; i < 5; i++)
            await anon.PostAsJsonAsync("/auth/register", new { name = $"Lọc {i}", email = $"zzq{i}@t.com", password = "Abcdef1!", confirmPassword = "Abcdef1!" });
        var admin = await AdminClient(f);

        var d = (await (await admin.GetAsync("/admin/users?keyword=zzq&take=2&page=3")).Content.ReadFromJsonAsync<JsonElement>()).GetProperty("data");
        Assert.Equal(5, d.GetProperty("totalItem").GetInt32());
        Assert.Equal(3, d.GetProperty("totalPage").GetInt32());
        Assert.Equal(1, d.GetProperty("pageRows").GetInt32());   // trang cuối chỉ còn 1
        Assert.False(d.GetProperty("hasNextPage").GetBoolean());
    }
}
