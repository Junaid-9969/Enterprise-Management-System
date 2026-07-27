package com.enterprise.efws.repository;

import com.enterprise.efws.entity.Budget;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface BudgetRepository extends JpaRepository<Budget, Long> {

    List<Budget> findByDepartmentIdAndFiscalYear(Long departmentId, Integer fiscalYear);

    List<Budget> findByFiscalYearAndIsActive(Integer fiscalYear, Boolean isActive);

    Optional<Budget> findByDepartmentIdAndFiscalYearAndCategory(Long departmentId, Integer fiscalYear, String category);

    @Query("SELECT SUM(b.allocatedAmount) FROM Budget b WHERE b.department.id = :deptId AND b.fiscalYear = :year AND b.isActive = true")
    java.math.BigDecimal getTotalAllocatedByDepartmentAndYear(@Param("deptId") Long deptId, @Param("year") Integer year);

    @Query("SELECT SUM(b.spentAmount) FROM Budget b WHERE b.department.id = :deptId AND b.fiscalYear = :year")
    java.math.BigDecimal getTotalSpentByDepartmentAndYear(@Param("deptId") Long deptId, @Param("year") Integer year);
}
