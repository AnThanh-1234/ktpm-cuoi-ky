using System.Data.Common;
using Microsoft.EntityFrameworkCore.Diagnostics;

namespace Ecommerce.Api.Common.Persistence;

public sealed class DomainEventTransactionInterceptor(DomainEventInterceptor events) : DbTransactionInterceptor
{
    public override void TransactionCommitted(DbTransaction transaction, TransactionEndEventData eventData)
        => events.PublishPendingAsync(CancellationToken.None).GetAwaiter().GetResult();

    public override Task TransactionCommittedAsync(
        DbTransaction transaction,
        TransactionEndEventData eventData,
        CancellationToken cancellationToken = default)
        => events.PublishPendingAsync(cancellationToken);

    public override void TransactionRolledBack(DbTransaction transaction, TransactionEndEventData eventData)
        => events.ClearPending();

    public override Task TransactionRolledBackAsync(
        DbTransaction transaction,
        TransactionEndEventData eventData,
        CancellationToken cancellationToken = default)
    {
        events.ClearPending();
        return Task.CompletedTask;
    }
}
